import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { messageSchema } from "@/lib/validations";
import {
  sendSMS,
  sendWhatsApp,
  validateTrialRecipient,
} from "@/lib/integrations/twilio";
import { sendEmail } from "@/lib/integrations/resend";

/**
 * API route for sending messages
 * POST /api/messages - Send a new message
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = messageSchema.parse(body);

    // Get channel details
    const channel = await prisma.channel.findUnique({
      where: { id: validatedData.channelId },
    });

    if (!channel) {
      return NextResponse.json({ error: "Channel not found" }, { status: 404 });
    }

    // Get thread details
    const thread = await prisma.thread.findUnique({
      where: { id: validatedData.threadId },
      include: { contact: { include: { identifiers: true } } },
    });

    if (!thread) {
      return NextResponse.json({ error: "Thread not found" }, { status: 404 });
    }

    // Find recipient identifier based on channel type
    // Map ChannelType to IdentifierType
    const identifierTypeMap: Record<string, string> = {
      SMS: "PHONE",
      WHATSAPP: "PHONE",
      EMAIL: "EMAIL",
      // TWITTER: "TWITTER",
      // FACEBOOK: "FACEBOOK",
      // SLACK: "SLACK",
    };

    const targetIdentifierType = identifierTypeMap[channel.type] || "CUSTOM";
    const recipient = thread.contact.identifiers.find(
      (id: { type: string; value: string }) => id.type === targetIdentifierType
    );

    if (!recipient) {
      return NextResponse.json(
        { error: "Recipient not found for channel type" },
        { status: 400 }
      );
    }

    let externalId: string;
    let status = "SENT";

    // Send message based on channel type
    switch (channel.type) {
      case "SMS":
        // Check trial mode restrictions
        if (
          channel.isTrial &&
          !(await validateTrialRecipient(recipient.value))
        ) {
          return NextResponse.json(
            { error: "Trial mode: Can only send to verified numbers" },
            { status: 403 }
          );
        }
        const smsResult = await sendSMS(
          recipient.value,
          validatedData.body,
          Array.isArray(validatedData.metadata?.mediaUrls)
            ? (validatedData.metadata.mediaUrls as string[])
            : undefined,
          channel.identifier
        );
        externalId = smsResult.sid;
        break;

      case "WHATSAPP":
        if (
          channel.isTrial &&
          !(await validateTrialRecipient(recipient.value))
        ) {
          return NextResponse.json(
            { error: "Trial mode: Can only send to verified numbers" },
            { status: 403 }
          );
        }
        const whatsappResult = await sendWhatsApp(
          recipient.value,
          validatedData.body,
          Array.isArray(validatedData.metadata?.mediaUrls)
            ? (validatedData.metadata.mediaUrls as string[])
            : undefined,
          channel.identifier
        );
        externalId = whatsappResult.sid;
        break;

      case "EMAIL":
        const emailResult = await sendEmail(
          recipient.value,
          validatedData.subject || "",
          validatedData.bodyHtml || validatedData.body,
          validatedData.body,
          channel.identifier
        );
        externalId = emailResult.id;
        break;

      default:
        return NextResponse.json(
          { error: "Unsupported channel type" },
          { status: 400 }
        );
    }

    // Create message record
    const message = await prisma.message.create({
      data: {
        threadId: validatedData.threadId,
        channelId: validatedData.channelId,
        channelType: channel.type,
        direction: "OUTBOUND",
        status,
        subject: validatedData.subject,
        body: validatedData.body,
        bodyHtml: validatedData.bodyHtml,
        externalId,
        metadata: validatedData.metadata,
      },
    });

    // Update thread
    await prisma.thread.update({
      where: { id: validatedData.threadId },
      data: {
        lastMessageAt: new Date(),
        isUnread: false,
      },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error: any) {
    console.error("Error sending message:", error);
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || "Failed to send message" },
      { status: 500 }
    );
  }
}
