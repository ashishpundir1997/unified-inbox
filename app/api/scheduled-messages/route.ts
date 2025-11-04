import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { scheduledMessageSchema } from "@/lib/validations";
import { auth } from "@/lib/auth";

/**
 * API route for scheduled messages
 * POST /api/scheduled-messages - Create a scheduled message
 * GET /api/scheduled-messages - List scheduled messages
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = scheduledMessageSchema.parse(body);

    // Get userId from session/auth or fallback to first user
    let userId: string | undefined;
    try {
      const session = await auth.api.getSession();
      userId = (session as any)?.user?.id;
    } catch {}
    if (!userId) {
      const firstUser = await prisma.user.findFirst({ select: { id: true } });
      if (!firstUser) {
        return NextResponse.json(
          { error: "No user available to schedule message" },
          { status: 400 }
        );
      }
      userId = firstUser.id;
    }

    const scheduledMessage = await prisma.scheduledMessage.create({
      data: {
        threadId: validatedData.threadId,
        channelId: validatedData.channelId,
        userId,
        body: validatedData.body,
        bodyHtml: validatedData.bodyHtml,
        scheduledAt: validatedData.scheduledAt,
        metadata: validatedData.metadata,
      },
    });

    return NextResponse.json(scheduledMessage, { status: 201 });
  } catch (error: any) {
    console.error("Error creating scheduled message:", error);
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create scheduled message" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const threadId = searchParams.get("threadId");

    const where: any = {
      status: "PENDING",
    };

    if (threadId) {
      where.threadId = threadId;
    }

    const scheduledMessages = await prisma.scheduledMessage.findMany({
      where,
      include: {
        thread: {
          include: {
            contact: true,
          },
        },
        channel: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
    });

    return NextResponse.json(scheduledMessages);
  } catch (error) {
    console.error("Error fetching scheduled messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch scheduled messages" },
      { status: 500 }
    );
  }
}
