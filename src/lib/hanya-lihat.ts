import { NextResponse } from "next/server";

/**
 * Mode hanya lihat (0.7.6, keputusan Pak Gun 23 Des 2026):
 * pengawas/kepala sekolah MURNI dari GezyLogin (tanpa guru/admin/
 * superadmin) masuk panel sebagai peran lokal VIEWER — boleh melihat
 * seluruh panel, tetapi semua mutasi ditolak di server. Guru yang
 * merangkap pengawas/kepsek tetap EDITOR penuh (lihat
 * mapGezyLoginRoles di gezylogin.ts).
 *
 * Guard ini dipasang di SEMUA handler mutasi API panel (non-GET).
 * Yang tidak digerbangi: keluar (signOut NextAuth, bukan rute API
 * panel) dan formulir kontak publik (POST /api/contact adalah
 * kiriman pengunjung situs, bukan mutasi panel). Gezy-Web tidak
 * punya halaman profil/ganti sandi mandiri, jadi tidak ada
 * pengecualian profil di sini.
 */

export const HANYA_LIHAT_ERROR =
  "Akun Anda hanya dapat melihat panel (mode hanya lihat), tidak dapat mengubah data. Hubungi admin sekolah bila perlu mengubah isi situs.";

export function isHanyaLihat(role: unknown): boolean {
  return role === "VIEWER";
}

/** Keputusan murni guard mutasi, terpisah dari NextResponse agar mudah diuji. */
export function keputusanMutasiHanyaLihat(role: unknown): {
  status: 403;
  error: string;
} | null {
  if (!isHanyaLihat(role)) return null;
  return { status: 403, error: HANYA_LIHAT_ERROR };
}

/**
 * Pasang di awal handler mutasi sesudah `const session = await auth();`:
 *
 *   const tolak = guardMutasiHanyaLihat(session);
 *   if (tolak) return tolak;
 *
 * Sesi kosong menghasilkan null supaya pemeriksaan 401 yang sudah ada
 * di handler tetap yang menjawab.
 */
export function guardMutasiHanyaLihat(
  session: { user?: { role?: string } | null } | null | undefined
): NextResponse | null {
  const keputusan = keputusanMutasiHanyaLihat(session?.user?.role);
  if (!keputusan) return null;
  return NextResponse.json(
    { error: keputusan.error },
    { status: keputusan.status }
  );
}
