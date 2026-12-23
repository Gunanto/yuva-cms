import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { navItemSchema } from "@/lib/validations";

export async function GET() {
  try {
    const navItems = await db.navItem.findMany({
      orderBy: { order: "asc" },
      include: {
        page: {
          select: {
            id: true,
            title: true,
            slug: true,
            children: {
              where: { published: true, showInNav: true },
              select: { id: true, title: true, slug: true },
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    return NextResponse.json(navItems);
  } catch (error) {
    console.error("Error fetching nav items:", error);
    return NextResponse.json({ error: "Failed to fetch nav items" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = navItemSchema.parse(body);

    // Get the highest order value
    const lastItem = await db.navItem.findFirst({
      orderBy: { order: "desc" },
    });
    const nextOrder = (lastItem?.order ?? -1) + 1;

    const navItem = await db.navItem.create({
      data: {
        ...validatedData,
        order: validatedData.order || nextOrder,
      },
      include: {
        page: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    return NextResponse.json(navItem, { status: 201 });
  } catch (error) {
    console.error("Error creating nav item:", error);
    return NextResponse.json({ error: "Failed to create nav item" }, { status: 500 });
  }
}
