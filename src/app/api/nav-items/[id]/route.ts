import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { navItemSchema } from "@/lib/validations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const navItem = await db.navItem.findUnique({
      where: { id },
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

    if (!navItem) {
      return NextResponse.json({ error: "Nav item not found" }, { status: 404 });
    }

    return NextResponse.json(navItem);
  } catch (error) {
    console.error("Error fetching nav item:", error);
    return NextResponse.json({ error: "Failed to fetch nav item" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = navItemSchema.partial().parse(body);

    const navItem = await db.navItem.update({
      where: { id },
      data: validatedData,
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

    return NextResponse.json(navItem);
  } catch (error) {
    console.error("Error updating nav item:", error);
    return NextResponse.json({ error: "Failed to update nav item" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if item is protected
    const navItem = await db.navItem.findUnique({ where: { id } });
    if (!navItem) {
      return NextResponse.json({ error: "Nav item not found" }, { status: 404 });
    }
    if (navItem.isProtected) {
      return NextResponse.json({ error: "Item menu ini tidak dapat dihapus" }, { status: 403 });
    }

    await db.navItem.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting nav item:", error);
    return NextResponse.json({ error: "Failed to delete nav item" }, { status: 500 });
  }
}
