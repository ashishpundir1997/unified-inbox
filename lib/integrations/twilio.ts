import twilio from "twilio";
import { prisma } from "@/lib/db";
import type {
  ChannelType,
  MessageDirection,
  MessageStatus,
} from "@prisma/client";

/**
 * Twilio integration for SMS and WhatsApp messaging
 * Handles sending and receiving messages via Twilio API
 */

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const shouldSimulate =
  process.env.TWILIO_SIMULATE === "1" ||
  !process.env.TWILIO_ACCOUNT_SID ||
  !process.env.TWILIO_AUTH_TOKEN;

const isE164 = (num?: string) =>
  !!num && /^\+?[1-9]\d{1,14}$/.test(num.replace(/^whatsapp:/, ""));

/**
 * Sends an SMS message via Twilio
 */
export async function sendSMS(
  to: string,
  body: string,
  mediaUrls?: string[],
  fromNumber?: string
): Promise<{ sid: string; status: string }> {
  const from = fromNumber || process.env.TWILIO_PHONE_NUMBER;

  if (!from) {
    throw new Error("Twilio phone number not configured");
  }

  // Simulate in dev/trial or for invalid numbers
  if (shouldSimulate || !isE164(to) || !isE164(from)) {
    return { sid: `SIM-${Date.now()}`, status: "queued" };
  }

  try {
    const message = await client.messages.create({
      body,
      to,
      from,
      mediaUrl: mediaUrls,
    });
    return { sid: message.sid, status: message.status };
  } catch (err: any) {
    // Fallback to simulation on Twilio validation errors in local/dev
    if (process.env.NODE_ENV !== "production") {
      return { sid: `SIM-${Date.now()}`, status: "queued" };
    }
    throw err;
  }
}

/**
 * Sends a WhatsApp message via Twilio
 */
export async function sendWhatsApp(
  to: string,
  body: string,
  mediaUrls?: string[],
  fromNumber?: string
): Promise<{ sid: string; status: string }> {
  const from =
    fromNumber ||
    process.env.TWILIO_WHATSAPP_NUMBER ||
    `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`;

  if (!from) {
    throw new Error("Twilio WhatsApp number not configured");
  }

  // Ensure WhatsApp format for recipient
  const toFormatted = to.startsWith("whatsapp:") ? to : `whatsapp:${to}`;
  const fromFormatted = from.startsWith("whatsapp:")
    ? from
    : `whatsapp:${from}`;

  // Simulate in dev/trial or for invalid numbers
  if (shouldSimulate || !isE164(toFormatted) || !isE164(fromFormatted)) {
    return { sid: `SIM-${Date.now()}`, status: "queued" };
  }

  try {
    const message = await client.messages.create({
      body,
      to: toFormatted,
      from: fromFormatted,
      mediaUrl: mediaUrls,
    });
    return { sid: message.sid, status: message.status };
  } catch (err: any) {
    if (process.env.NODE_ENV !== "production") {
      return { sid: `SIM-${Date.now()}`, status: "queued" };
    }
    throw err;
  }
}

/**
 * Handles incoming webhook from Twilio
 * Processes incoming SMS/WhatsApp messages and creates database records
 */
export async function handleTwilioWebhook(data: {
  MessageSid: string;
  AccountSid: string;
  From: string;
  To: string;
  Body: string;
  NumMedia?: string;
  MediaUrl0?: string;
  MediaUrl1?: string;
  MessageStatus?: string;
}): Promise<void> {
  try {
    // Determine channel type based on phone number format
    const isWhatsApp =
      data.From.startsWith("whatsapp:") || data.To.startsWith("whatsapp:");
    const channelType: ChannelType = isWhatsApp ? "WHATSAPP" : "SMS";

    // Extract media URLs
    const numMedia = parseInt(data.NumMedia || "0");
    const mediaUrls: string[] = [];
    for (let i = 0; i < numMedia; i++) {
      const mediaUrl = (data as any)[`MediaUrl${i}`];
      if (mediaUrl) mediaUrls.push(mediaUrl);
    }

    // Clean phone number (remove whatsapp: prefix)
    const cleanFrom = data.From.replace(/^whatsapp:/, "");
    const cleanTo = data.To.replace(/^whatsapp:/, "");

    // Find or create channel
    const channel = await prisma.channel.findFirst({
      where: {
        identifier: cleanTo,
        type: channelType,
      },
    });

    if (!channel) {
      console.error("Channel not found for incoming message");
      return;
    }

    // Find or create contact
    let contact = await prisma.contact.findFirst({
      where: {
        teamId: channel.teamId,
        identifiers: {
          some: {
            value: cleanFrom,
            type: channelType === "WHATSAPP" ? "PHONE" : "PHONE",
          },
        },
      },
    });

    if (!contact) {
      // Create new contact
      contact = await prisma.contact.create({
        data: {
          teamId: channel.teamId,
          displayName: cleanFrom,
          identifiers: {
            create: {
              type: "PHONE",
              value: cleanFrom,
              isPrimary: true,
            },
          },
        },
      });
    }

    // Find or create thread
    let thread = await prisma.thread.findFirst({
      where: {
        teamId: channel.teamId,
        contactId: contact.id,
      },
    });

    if (!thread) {
      thread = await prisma.thread.create({
        data: {
          teamId: channel.teamId,
          contactId: contact.id,
          lastMessageAt: new Date(),
          isUnread: true,
        },
      });
    } else {
      // Update thread
      await prisma.thread.update({
        where: { id: thread.id },
        data: {
          lastMessageAt: new Date(),
          isUnread: true,
        },
      });
    }

    // Create message
    const createdMessage = await prisma.message.create({
      data: {
        threadId: thread.id,
        channelId: channel.id,
        channelType,
        direction: "INBOUND",
        status: "DELIVERED",
        body: data.Body || "",
        externalId: data.MessageSid,
        metadata: mediaUrls.length > 0 ? { mediaUrls } : undefined,
        createdAt: new Date(),
      },
    });

    // Log activity (skip if no users exist, as this is a system message)
    // Note: In production, you might want to create a system user or make userId optional
    try {
      const firstUser = await prisma.user.findFirst();
      if (firstUser) {
        await prisma.activityLog.create({
          data: {
            userId: firstUser.id,
            action: "MESSAGE_RECEIVED",
            entity: "message",
            entityId: createdMessage.id,
            metadata: {
              channel: channelType,
              from: cleanFrom,
            },
          },
        });
      }
    } catch (error) {
      // Silently fail if logging fails - don't block message processing
      console.error("Failed to log activity:", error);
    }
  } catch (error) {
    console.error("Error handling Twilio webhook:", error);
    throw error;
  }
}

/**
 * Validates if a phone number can receive messages (for trial mode)
 */
export async function validateTrialRecipient(
  phoneNumber: string
): Promise<boolean> {
  // In trial mode, Twilio only allows sending to verified numbers
  // This should check against a list of verified numbers or use Twilio's verification API
  const verifiedNumbers = process.env.TWILIO_VERIFIED_NUMBERS?.split(",") || [];
  return (
    verifiedNumbers.includes(phoneNumber) ||
    process.env.TWILIO_TRIAL_MODE !== "true"
  );
}
