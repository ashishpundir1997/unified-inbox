import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { contactSchema } from "@/lib/validations";

/**
 * API route for contacts
 * GET /api/contacts - List all contacts
 * POST /api/contacts - Create a new contact
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search");
    const teamId = searchParams.get("teamId") || "default-team";

    const where: any = { teamId };

    if (search) {
      where.OR = [
        { displayName: { contains: search, mode: "insensitive" } },
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { identifiers: { some: { value: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const contacts = await prisma.contact.findMany({
      where,
      include: {
        identifiers: true,
        threads: {
          select: {
            id: true,
            isUnread: true,
            lastMessageAt: true,
          },
        },
        _count: {
          select: {
            threads: true,
            notes: true,
          },
        },
      },
      orderBy: { displayName: "asc" },
      take: 100,
    });

    return NextResponse.json(contacts);
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return NextResponse.json({ error: "Failed to fetch contacts" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = contactSchema.parse(body);

    // TODO: Get teamId from session/auth
    const teamId = body.teamId || "default-team";

    // Check for duplicate contacts
    const existingContact = await prisma.contact.findFirst({
      where: {
        teamId,
        identifiers: {
          some: {
            value: {
              in: validatedData.identifiers.map((id) => id.value),
            },
          },
        },
      },
    });

    if (existingContact) {
      return NextResponse.json(
        { error: "Contact with this identifier already exists", existingContact },
        { status: 409 }
      );
    }

    const contact = await prisma.contact.create({
      data: {
        teamId,
        displayName: validatedData.displayName,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        identifiers: {
          create: validatedData.identifiers.map((id) => ({
            type: id.type,
            value: id.value,
            label: id.label,
            isPrimary: id.isPrimary || false,
          })),
        },
      },
      include: {
        identifiers: true,
      },
    });

    return NextResponse.json(contact, { status: 201 });
  } catch (error: any) {
    console.error("Error creating contact:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create contact" }, { status: 500 });
  }
}
