import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

/**
 * Salinan foto pengguna pusat milik sesi ini (0.7.8, kontrak
 * GezyLogin §7i). picture pusat bukan tautan publik; berkasnya
 * disalin saat login SSO dan hanya disajikan ke pemilik sesi di
 * sini. Belum ada salinan -> 404, header tampil inisial nama.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { fotoPusat: true, fotoPusatTipe: true, deletedAt: true },
  });
  if (!user || user.deletedAt || !user.fotoPusat) {
    return NextResponse.json({ error: "Foto belum ada" }, { status: 404 });
  }
  return new Response(new Uint8Array(user.fotoPusat) as BodyInit, {
    headers: {
      "Content-Type": user.fotoPusatTipe ?? "image/webp",
      "Cache-Control": "private, max-age=300",
    },
  });
}
