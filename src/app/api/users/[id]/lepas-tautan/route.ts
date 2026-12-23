import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { guardMutasiHanyaLihat } from "@/lib/hanya-lihat";
import { db } from "@/lib/db";
import { bolehLepasTautan } from "@/lib/lepas-tautan";
import type { LocalRole } from "@/lib/gezylogin";

/**
 * Lepas tautan SSO GezyLogin pengguna lokal (0.7.2, pola
 * GezyDafnil 1.1.3): admin/superadmin saja. Tautan login pusat
 * dihapus dan sesi pengguna itu dicabut dengan menaikkan
 * session_version (sesi JWT lama ditolak callback JWT). Peran lokal
 * tidak diubah. Gezy-Web tanpa sinkronisasi pengguna, jadi login
 * SSO berikutnya membuat akun lokal baru berperan mengikuti pusat;
 * akun lokal ini tetap ada untuk login kata sandi lokal.
 */
export async function POST(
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
    const target = await db.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        gezyloginSub: true,
      },
    });
    if (!target) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan" },
        { status: 404 }
      );
    }

    const keputusan = bolehLepasTautan(
      { id: session.user.id, role: session.user.role },
      { id: target.id, role: target.role as LocalRole, gezyloginSub: target.gezyloginSub }
    );
    if (!keputusan.boleh) {
      return NextResponse.json(
        { error: keputusan.pesan },
        { status: keputusan.status }
      );
    }

    const subLama = target.gezyloginSub;
    // Syarat gezyloginSub = sub lama menjaga pelepasan atomik: bila
    // tautan baru saja berubah (dilepas/ditautkan ulang admin lain),
    // tidak ada baris yang cocok dan admin diminta memuat ulang.
    const hasil = await db.user.updateMany({
      where: { id: target.id, gezyloginSub: subLama },
      data: {
        gezyloginSub: null,
        sessionVersion: { increment: 1 },
        // Salinan foto pusat ikut dilepas (0.7.8).
        centralPictureUrl: null,
        fotoPusat: null,
        fotoPusatTipe: null,
        fotoPusatUpdatedAt: null,
        fotoPusatAda: false,
      },
    });
    if (hasil.count !== 1) {
      return NextResponse.json(
        { error: "Tautan akun itu baru saja berubah. Muat ulang daftar pengguna." },
        { status: 409 }
      );
    }

    // Gezy-Web tidak punya tabel Log Aktivitas; catat ke log server
    // (journalctl -u yuva-cms) supaya pelepasan tetap terlacak.
    console.info(
      `[lepas-tautan-sso] aktor=${session.user.email ?? session.user.id} ` +
        `target=${target.email} subPusat=${subLama}`
    );

    const nama = target.name || target.email;
    return NextResponse.json({
      ok: true,
      pesan:
        `Tautan GezyLogin ${nama} dilepas dan sesinya dicabut. ` +
        "Login SSO berikutnya akan membuat akun lokal baru dengan peran mengikuti pusat; " +
        "akun lokal ini tetap ada untuk login kata sandi lokal.",
    });
  } catch (error) {
    console.error("Error melepas tautan GezyLogin:", error);
    return NextResponse.json(
      { error: "Gagal melepas tautan GezyLogin" },
      { status: 500 }
    );
  }
}
