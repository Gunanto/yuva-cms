import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageSchema } from "@/lib/validations";

export async function GET() {
  try {
    const pages = await db.page.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        title: true,
        parentId: true,
        published: true,
        showInNav: true,
      },
      orderBy: { title: "asc" },
    });

    return NextResponse.json(pages);
  } catch (error) {
    console.error("Error fetching pages:", error);
    return NextResponse.json({ error: "Failed to fetch pages" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = pageSchema.parse(body);

    // Get the highest order value for NavItem
    const lastNavItem = await db.navItem.findFirst({
      orderBy: { order: "desc" },
    });
    const nextNavOrder = (lastNavItem?.order ?? -1) + 1;

    // Create page with auto-generated NavItem if showInNav is true
    const page = await db.page.create({
      data: {
        ...validatedData,
        authorId: session.user.id,
        // Auto-create NavItem if showInNav is true
        ...(validatedData.showInNav && {
          navItem: {
            create: {
              title: validatedData.title,
              type: "PAGE",
              order: nextNavOrder,
              isProtected: false,
              openInNewTab: false,
            },
          },
        }),
      },
      include: {
        navItem: true,
      },
    });

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    console.error("Error creating page:", error);
    return NextResponse.json({ error: "Failed to create page" }, { status: 500 });
  }
}
