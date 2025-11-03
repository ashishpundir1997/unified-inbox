import { NextRequest, NextResponse } from "next/server";
import { handleTwilioWebhook } from "@/lib/integrations/twilio";

/**
 * Twilio webhook endpoint
 * Handles incoming SMS and WhatsApp messages
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const data = Object.fromEntries(formData);

    await handleTwilioWebhook(data as any);

    // Return TwiML response (empty for acknowledgment)
    return new NextResponse(
      '<?xml version="1.0" encoding="UTF-8"?><Response></Response>',
      {
        status: 200,
        headers: {
          "Content-Type": "text/xml",
        },
      }
    );
  } catch (error) {
    console.error("Twilio webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  // Health check endpoint for Twilio
  return NextResponse.json({ status: "ok" });
}
