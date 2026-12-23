import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { UPLOAD_DIR } from "@/lib/uploads";
import {
  MAKS_FOTO_HERO_SEKALI,
  MAKS_UKURAN_FOTO_HERO,
  TIPE_FOTO_HERO,
  normalisasiGaleriHero,
} from "@/lib/hero-galeri";
import { konversiKeWebp } from "@/lib/hero-foto";

// Galeri foto hero (0.6.0). Hanya ADMIN/SUPER_ADMIN.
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

export async function GET() {
  const tolak = await wajibAdmin();
  if (tolak) return tolak;
  const [photos, settings] = await Promise.all([
    db.heroPhoto.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
    db.siteSettings.findFirst(),
  ]);
  return NextResponse.json({ photos, settings: normalisasiGaleriHero(settings) });
}

// Unggah banyak foto sekaligus; tiap berkas dikonversi ke WebP di
// server, nama acak UUID. Laporan per berkas: berhasil/gagal+alasan.
export async function POST(request: NextRequest) {
  const tolak = await wajibAdmin();
  if (tolak) return tolak;
  const formData = await request.formData().catch(() => null);
  const files = (formData?.getAll("files") ?? []).filter(
    (f): f is File => f instanceof File && f.size > 0,
  );
  if (files.length === 0) {
    return NextResponse.json({ error: "Tidak ada berkas yang diunggah" }, { status: 400 });
  }
  if (files.length > MAKS_FOTO_HERO_SEKALI) {
    return NextResponse.json(
      { error: `Maksimal ${MAKS_FOTO_HERO_SEKALI} foto sekali unggah` },
      { status: 400 },
    );
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  const terakhir = await db.heroPhoto.findFirst({ orderBy: { order: "desc" } });
  let urutan = (terakhir?.order ?? -1) + 1;
  const berhasil: { id: string; url: string }[] = [];
  const gagal: { nama: string; alasan: string }[] = [];
  for (const file of files) {
    if (!TIPE_FOTO_HERO.includes(file.type)) {
      gagal.push({ nama: file.name, alasan: "Jenis berkas tidak didukung. Gunakan JPG, PNG, WebP, AVIF, atau GIF." });
      continue;
    }
    if (file.size > MAKS_UKURAN_FOTO_HERO) {
      gagal.push({ nama: file.name, alasan: "Ukuran melebihi 10 MB" });
      continue;
    }
    try {
      const webp = await konversiKeWebp(Buffer.from(await file.arrayBuffer()));
      const filename = `${randomUUID()}.webp`;
      await writeFile(path.join(UPLOAD_DIR, filename), webp);
      const foto = await db.heroPhoto.create({
        data: { url: `/uploads/${filename}`, order: urutan++ },
      });
      berhasil.push({ id: foto.id, url: foto.url });
    } catch {
      gagal.push({ nama: file.name, alasan: "Berkas tidak terbaca sebagai gambar" });
    }
  }
  return NextResponse.json({ berhasil, gagal });
}

// PATCH: { ids: [...] } urutan baru, atau { settings: {...} }.
export async function PATCH(request: NextRequest) {
  const tolak = await wajibAdmin();
  if (tolak) return tolak;
  const body = await request.json().catch(() => null);
  if (Array.isArray(body?.ids)) {
    const ids = body.ids.filter((x: unknown) => typeof x === "string");
    await db.$transaction(
      ids.map((id: string, i: number) =>
        db.heroPhoto.update({ where: { id }, data: { order: i } }),
      ),
    );
    return NextResponse.json({ ok: true });
  }
  if (body?.settings) {
    const settings = normalisasiGaleriHero(body.settings);
    const existing = await db.siteSettings.findFirst();
    if (existing) {
      await db.siteSettings.update({ where: { id: existing.id }, data: settings });
    } else {
      await db.siteSettings.create({ data: { id: "default", ...settings } });
    }
    return NextResponse.json({ ok: true, settings });
  }
  return NextResponse.json({ error: "Permintaan tidak dikenal" }, { status: 400 });
}
