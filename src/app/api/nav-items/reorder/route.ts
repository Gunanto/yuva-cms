import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { navItemReorderSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const tolakHanyaLihat = guardMutasiHanyaLihat(session);
    if (tolakHanyaLihat) return tolakHanyaLihat;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { items } = navItemReorderSchema.parse(body);

    // Update all items in a transaction
    await db.$transaction(
      items.map((item) =>
        db.navItem.update({
          where: { id: item.id },
          data: { order: item.order },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error reordering nav items:", error);
    return NextResponse.json({ error: "Failed to reorder nav items" }, { status: 500 });
  }
}
