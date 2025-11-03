import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * API route for analytics
 * GET /api/analytics - Get analytics data for dashboard
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const teamId = searchParams.get("teamId") || "default-team";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {
      thread: {
        teamId,
      },
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    // Get total messages
    const totalMessages = await prisma.message.count({
      where: {
        ...where,
        direction: "OUTBOUND",
      },
    });

    // Get read messages
    const readMessages = await prisma.messageAnalytics.count({
      where: {
        message: {
          ...where,
          direction: "OUTBOUND",
        },
        openedAt: { not: null },
      },
    });

    // Calculate open rate
    const openRate = totalMessages > 0 ? (readMessages / totalMessages) * 100 : 0;

    // Get messages by channel
    const messagesByChannel = await prisma.message.groupBy({
      by: ["channelType"],
      where: {
        ...where,
        direction: "OUTBOUND",
      },
      _count: true,
    });

    // Get average response time
    const threads = await prisma.thread.findMany({
      where: {
        teamId,
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    let totalResponseTime = 0;
    let responseCount = 0;

    for (const thread of threads) {
      const messages = thread.messages;
      for (let i = 0; i < messages.length - 1; i++) {
        if (messages[i].direction === "INBOUND" && messages[i + 1].direction === "OUTBOUND") {
          const responseTime = messages[i + 1].createdAt.getTime() - messages[i].createdAt.getTime();
          totalResponseTime += responseTime;
          responseCount++;
        }
      }
    }

    const avgResponseTime = responseCount > 0 ? totalResponseTime / responseCount : 0;

    // Format average response time (hours, minutes, seconds)
    const formatResponseTime = (ms: number) => {
      const hours = Math.floor(ms / (1000 * 60 * 60));
      const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
      return { hours, minutes };
    };

    return NextResponse.json({
      openRate: Math.round(openRate * 100) / 100,
      totalMessages,
      readMessages,
      messagesByChannel: messagesByChannel.map((item: { channelType: string; _count: number }) => ({
        channel: item.channelType,
        count: item._count,
      })),
      avgResponseTime: formatResponseTime(avgResponseTime),
      totalThreads: threads.length,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
