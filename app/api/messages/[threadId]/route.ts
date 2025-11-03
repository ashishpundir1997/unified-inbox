import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * API route for thread messages
 * GET /api/messages/[threadId] - Get all messages in a thread
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ threadId: string }> }
) {
  try {
    const { threadId } = await params;
    const messages = await prisma.message.findMany({
      where: { threadId },
      include: {
        channel: true,
        scheduledMessage: true,
        analytics: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Mark thread as read
    await prisma.thread.update({
      where: { id: threadId },
      data: { isUnread: false },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}
