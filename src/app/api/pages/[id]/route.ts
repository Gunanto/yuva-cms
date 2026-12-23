import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { pageSchema } from "@/lib/validations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const page = await db.page.findFirst({
      where: { id, deletedAt: null },
      include: { navItem: true },
    });

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    console.error("Error fetching page:", error);
    return NextResponse.json({ error: "Failed to fetch page" }, { status: 500 });
  }
}

export async function PUT(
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
    const validatedData = pageSchema.parse(body);

    // Get existing page with navItem
    const existingPage = await db.page.findFirst({
      where: { id, deletedAt: null },
      include: { navItem: true },
    });

    if (!existingPage) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    // Handle NavItem based on showInNav and parentId changes
    // Child pages should NOT have their own NavItem - they appear in parent's dropdown
    let navItemOperation = {};

    const isChildPage = !!validatedData.parentId;
    const shouldHaveNavItem = validatedData.showInNav && !isChildPage;

    if (shouldHaveNavItem && !existingPage.navItem) {
      // Create new NavItem (only for top-level pages)
      const lastNavItem = await db.navItem.findFirst({
        orderBy: { order: "desc" },
      });
      const nextNavOrder = (lastNavItem?.order ?? -1) + 1;

      navItemOperation = {
        navItem: {
          create: {
            title: validatedData.title,
            type: "PAGE" as const,
            order: nextNavOrder,
            isProtected: false,
            openInNewTab: false,
          },
        },
      };
    } else if (!shouldHaveNavItem && existingPage.navItem) {
      // Delete existing NavItem if page becomes child or showInNav is disabled (only if not protected)
      if (!existingPage.navItem.isProtected) {
        navItemOperation = {
          navItem: {
            delete: true,
          },
        };
      }
    } else if (shouldHaveNavItem && existingPage.navItem) {
      // Update NavItem title if page title changed
      navItemOperation = {
        navItem: {
          update: {
            title: validatedData.title,
          },
        },
      };
    }

    const page = await db.page.update({
      where: { id },
      data: {
        ...validatedData,
        ...navItemOperation,
      },
      include: { navItem: true },
    });

    return NextResponse.json(page);
  } catch (error) {
    console.error("Error updating page:", error);
    return NextResponse.json({ error: "Failed to update page" }, { status: 500 });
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

    // Delete NavItem first if exists (cascade doesn't work with SetNull)
    await db.navItem.deleteMany({ where: { pageId: id } });

    // Soft delete the page
    await db.page.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting page:", error);
    return NextResponse.json({ error: "Failed to delete page" }, { status: 500 });
  }
}
