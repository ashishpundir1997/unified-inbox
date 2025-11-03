import { Resend } from "resend";

/**
 * Resend integration for email sending
 * Handles email composition and delivery via Resend API
 */

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Sends an email via Resend
 */
export async function sendEmail(
  to: string | string[],
  subject: string,
  html: string,
  text?: string,
  from?: string,
  attachments?: Array<{
    filename: string;
    content: string | Buffer;
  }>
): Promise<{ id: string }> {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("Resend API key not configured");
  }

  const { data, error } = await resend.emails.send({
    from: from || process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
    text,
    attachments,
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }

  return { id: data?.id || "unknown" };
}

/**
 * Handles incoming email webhook from Resend or IMAP
 * Note: This is a placeholder - actual implementation depends on your email provider
 */
export async function handleEmailWebhook(data: any): Promise<void> {
  // Implementation depends on your email provider (Resend webhooks, IMAP polling, etc.)
  console.log("Email webhook received:", data);
}
