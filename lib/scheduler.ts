import { prisma } from "./db";
import { sendSMS, sendWhatsApp } from "./integrations/twilio";
import { sendEmail } from "./integrations/resend";

/**
 * Message scheduler
 * Processes scheduled messages and sends them when ready
 * Should be run as a cron job or background worker
 */
export async function processScheduledMessages() {
  const now = new Date();

  // Find messages scheduled for now or earlier
  const scheduledMessages = await prisma.scheduledMessage.findMany({
    where: {
      status: "PENDING",
      scheduledAt: {
        lte: now,
      },
    },
    include: {
      thread: {
        include: {
          contact: {
            include: {
              identifiers: true,
            },
          },
        },
      },
      channel: true,
    },
  });

  for (const scheduled of scheduledMessages) {
    try {
      // Find recipient identifier based on channel type
      // Map ChannelType to IdentifierType
      const identifierTypeMap: Record<string, string> = {
        SMS: "PHONE",
        WHATSAPP: "PHONE",
        EMAIL: "EMAIL",
        TWITTER: "TWITTER",
        FACEBOOK: "FACEBOOK",
        SLACK: "SLACK",
      };
      
      const targetIdentifierType = identifierTypeMap[scheduled.channel.type] || "CUSTOM";
      const recipient = scheduled.thread.contact.identifiers.find(
        (id: { type: string; value: string }) => id.type === targetIdentifierType
      );

      if (!recipient) {
        console.error(`No recipient found for scheduled message ${scheduled.id}`);
        await prisma.scheduledMessage.update({
          where: { id: scheduled.id },
          data: { status: "CANCELLED" },
        });
        continue;
      }

      let externalId: string;

      // Send message based on channel type
      switch (scheduled.channel.type) {
        case "SMS":
          const smsResult = await sendSMS(
            recipient.value,
            scheduled.body,
            scheduled.metadata?.mediaUrls,
            scheduled.channel.identifier
          );
          externalId = smsResult.sid;
          break;

        case "WHATSAPP":
          const whatsappResult = await sendWhatsApp(
            recipient.value,
            scheduled.body,
            scheduled.metadata?.mediaUrls,
            scheduled.channel.identifier
          );
          externalId = whatsappResult.sid;
          break;

        case "EMAIL":
          const emailResult = await sendEmail(
            recipient.value,
            scheduled.body.split("\n")[0] || "No subject",
            scheduled.bodyHtml || scheduled.body,
            scheduled.body,
            scheduled.channel.identifier
          );
          externalId = emailResult.id;
          break;

        default:
          console.error(`Unsupported channel type: ${scheduled.channel.type}`);
          await prisma.scheduledMessage.update({
            where: { id: scheduled.id },
            data: { status: "CANCELLED" },
          });
          continue;
      }

      // Create message record
      const message = await prisma.message.create({
        data: {
          threadId: scheduled.threadId,
          channelId: scheduled.channelId,
          channelType: scheduled.channel.type,
          direction: "OUTBOUND",
          status: "SENT",
          body: scheduled.body,
          bodyHtml: scheduled.bodyHtml,
          externalId,
          metadata: scheduled.metadata,
        },
      });

      // Update scheduled message status
      await prisma.scheduledMessage.update({
        where: { id: scheduled.id },
        data: {
          status: "SENT",
          messageId: message.id,
        },
      });

      // Update thread
      await prisma.thread.update({
        where: { id: scheduled.threadId },
        data: {
          lastMessageAt: new Date(),
          isUnread: false,
        },
      });
    } catch (error) {
      console.error(`Error processing scheduled message ${scheduled.id}:`, error);
      // Optionally mark as failed or retry
    }
  }
}

/**
 * Cron-like scheduler endpoint
 * Can be called by a cron service or run as a background job
 */
export async function runScheduler() {
  try {
    await processScheduledMessages();
    return { success: true, processed: "scheduled messages processed" };
  } catch (error) {
    console.error("Scheduler error:", error);
    return { success: false, error: String(error) };
  }
}
