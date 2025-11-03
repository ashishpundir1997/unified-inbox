import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * API route for individual contact
 * GET /api/contacts/[contactId] - Get contact details with threads and notes
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ contactId: string }> }
) {
  const { contactId } = await params;
  try {
    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: {
        identifiers: true,
        threads: {
          include: {
            messages: {
              take: 1,
              orderBy: { createdAt: "desc" },
            },
          },
          orderBy: { lastMessageAt: "desc" },
        },
        notes: {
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
        },
      },
    });

    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    return NextResponse.json(contact);
  } catch (error) {
    console.error("Error fetching contact:", error);
    return NextResponse.json({ error: "Failed to fetch contact" }, { status: 500 });
  }
}
