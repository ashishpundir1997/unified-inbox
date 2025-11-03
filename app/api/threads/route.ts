import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { threadFilterSchema } from "@/lib/validations";

/**
 * API route for threads
 * GET /api/threads - List all threads with filters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const filters = threadFilterSchema.parse({
      channel: searchParams.get("channel"),
      isUnread:
        searchParams.get("isUnread") === "true"
          ? true
          : searchParams.get("isUnread") === "false"
          ? false
          : undefined,
      isArchived:
        searchParams.get("isArchived") === "true"
          ? true
          : searchParams.get("isArchived") === "false"
          ? false
          : undefined,
      search: searchParams.get("search"),
      contactId: searchParams.get("contactId"),
      threadId: searchParams.get("threadId"),
    });

    // TODO: Get teamId from session/auth
    const teamId = searchParams.get("teamId") || "default-team";

    const where: any = { teamId };
    if (filters.threadId) {
      where.id = filters.threadId;
    }

    if (filters.contactId) {
      where.contactId = filters.contactId;
    }

    if (filters.isUnread !== undefined) {
      where.isUnread = filters.isUnread;
    }

    if (filters.isArchived !== undefined) {
      where.isArchived = filters.isArchived;
    }

    if (filters.search) {
      where.OR = [
        { subject: { contains: filters.search, mode: "insensitive" } },
        {
          contact: {
            displayName: { contains: filters.search, mode: "insensitive" },
          },
        },
        {
          messages: {
            some: { body: { contains: filters.search, mode: "insensitive" } },
          },
        },
      ];
    }

    if (filters.channel) {
      where.messages = {
        some: {
          channelType: filters.channel as any,
        },
      };
    }

    const threads = await prisma.thread.findMany({
      where,
      include: {
        contact: {
          include: {
            identifiers: true,
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            channel: true,
          },
        },
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: {
        lastMessageAt: "desc",
      },
      take: 100,
    });

    return NextResponse.json(threads);
  } catch (error: any) {
    console.error("Error fetching threads:", error);
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to fetch threads" },
      { status: 500 }
    );
  }
}
