import { NextRequest, NextResponse } from "next/server";
import { unlink } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { UPLOAD_DIR, UPLOAD_FILENAME_PATTERN } from "@/lib/uploads";

async function wajibAdmin() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Anda harus masuk terlebih dahulu" }, { status: 401 });
  const tolakHanyaLihat = guardMutasiHanyaLihat(session);
  if (tolakHanyaLihat) return tolakHanyaLihat;
  if (!["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Hanya admin yang dapat mengelola foto hero" }, { status: 403 });
  }
  return null;
}

// Aktif/nonaktif satu foto.
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const tolak = await wajibAdmin();
  if (tolak) return tolak;
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (typeof body?.active !== "boolean") {
    return NextResponse.json({ error: "active harus boolean" }, { status: 400 });
  }
  const foto = await db.heroPhoto.update({ where: { id }, data: { active: body.active } })
    .catch(() => null);
  if (!foto) return NextResponse.json({ error: "Foto tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ ok: true, photo: foto });
}

// Hapus baris + berkas WebP-nya.
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const tolak = await wajibAdmin();
  if (tolak) return tolak;
  const { id } = await params;
  const foto = await db.heroPhoto.findUnique({ where: { id } });
  if (!foto) return NextResponse.json({ error: "Foto tidak ditemukan" }, { status: 404 });
  await db.heroPhoto.delete({ where: { id } });
  const filename = path.basename(foto.url);
  if (UPLOAD_FILENAME_PATTERN.test(filename)) {
    await unlink(path.join(UPLOAD_DIR, filename)).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}
