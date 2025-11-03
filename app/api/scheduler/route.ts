import { NextResponse } from "next/server";
import { runScheduler } from "@/lib/scheduler";

/**
 * Scheduler endpoint
 * Processes scheduled messages
 * Should be called by a cron service or background worker
 * 
 * Example: Set up a cron job to call this endpoint every minute:
 * Format: "0 * * * *" (every minute)
 * Command: curl -X POST https://your-domain.com/api/scheduler
 */
export async function POST() {
  try {
    const result = await runScheduler();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Scheduler endpoint error:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function GET() {
  // Health check
  return NextResponse.json({ status: "ok", message: "Scheduler endpoint is running" });
}
