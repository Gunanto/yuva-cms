import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ambilDaftarAplikasi, portalGezyLogin } from "@/lib/aplikasi";

/**
 * Daftar aplikasi Gezy untuk pengalih aplikasi di header panel
 * admin. Peramban hanya menerima nama+ikon+href; secret klien dan
 * token client_credentials tidak pernah keluar dari server.
 *
 * Sesi Auth.js membawa id akun lokal; sub GezyLogin dibaca dari DB
 * (kolom gezylogin_sub) supaya sesi lama — termasuk login email
 * lama yang belum tertaut — tetap jalan apa adanya. Pengguna tanpa
 * sub, atau kegagalan ambil dari pusat, menghasilkan daftar kosong
 * + tautan Portal saja, bukan error: halaman tidak rusak.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let daftar;
  try {
    const user = await db.user.findFirst({
      where: { id: session.user.id, deletedAt: null },
      select: { gezyloginSub: true },
    });
    daftar = await ambilDaftarAplikasi(user?.gezyloginSub ?? null);
  } catch {
    // DB bermasalah pun panel cukup menampilkan tautan Portal.
    daftar = { apps: [], portal: portalGezyLogin(), sumber: "cadangan" as const };
  }

  return NextResponse.json(
    {
      ok: true,
      portal: daftar.portal,
      apps: daftar.apps.map((a) => ({
        client_id: a.clientId,
        name: a.nama,
        icon: a.ikon,
        href: a.href,
        di_sini: a.diSini,
      })),
    },
    { headers: { "cache-control": "private, no-store" } }
  );
}
