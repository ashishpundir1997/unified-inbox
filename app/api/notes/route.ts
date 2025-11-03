import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { noteSchema } from "@/lib/validations";

/**
 * API route for notes
 * POST /api/notes - Create a new note
 * GET /api/notes - List notes
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = noteSchema.parse(body);

    // TODO: Get userId from session/auth
    const userId = body.userId || "default-user";

    const note = await prisma.note.create({
      data: {
        threadId: validatedData.threadId,
        contactId: validatedData.contactId,
        userId,
        content: validatedData.content,
        isPrivate: validatedData.isPrivate || false,
        mentions: validatedData.mentions || [],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (error: any) {
    console.error("Error creating note:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create note" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const threadId = searchParams.get("threadId");
    const contactId = searchParams.get("contactId");
    const teamId = searchParams.get("teamId");

    const where: any = {};

    if (threadId) where.threadId = threadId;
    if (contactId) where.contactId = contactId;
    if (teamId) where.teamId = teamId;

    const notes = await prisma.note.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    return NextResponse.json({ error: "Failed to fetch notes" }, { status: 500 });
  }
}
