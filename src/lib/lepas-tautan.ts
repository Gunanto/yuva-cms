import { isPlaceholderEmail, type LocalRole } from "./gezylogin";

/**
 * Lepas tautan SSO GezyLogin (0.7.2), pola GezyDafnil 1.1.3.
 *
 * Gezy-Web tidak punya sinkronisasi pengguna — akun lokal lahir dari
 * login SSO pertama (JIT) atau ditautkan lewat email pusat. Bila
 * tautan itu salah (akun pusat orang lain menempel ke akun lokal
 * ini), admin/superadmin melepasnya dari panel Pengguna: tautan
 * login pusat dihapus dan sesi pengguna itu dicabut. Sesudah dilepas,
 * login SSO berikutnya membuat akun lokal baru dengan peran mengikuti
 * pusat (akun lokal lama tetap ada, hanya tidak tertaut lagi).
 *
 * Fungsi di berkas ini murni (tanpa DB) supaya keputusan izin, label
 * akun pusat, dan langkah konfirmasi tombol bisa diuji langsung.
 */

export interface TargetLepasTautan {
  id: string;
  role: LocalRole;
  gezyloginSub: string | null;
}

export type KeputusanLepasTautan =
  | { boleh: true }
  | { boleh: false; status: 400 | 403 | 409; pesan: string };

/**
 * Siapa boleh melepas tautan siapa:
 * - Hanya ADMIN dan SUPER_ADMIN (EDITOR ditolak).
 * - Akun SUPER_ADMIN hanya boleh dilepas SUPER_ADMIN lain, supaya
 *   admin biasa tidak bisa mencabut sesi super admin.
 * - Tidak boleh melepas tautan sendiri: akun JIT tidak punya kata
 *   sandi lokal yang diketahui, melepas tautan sendiri bisa berarti
 *   terkunci dari akun ini — minta admin lain.
 * - Akun yang tidak tertaut ditolak 409 (tidak ada yang dilepas).
 */
export function bolehLepasTautan(
  aktor: { id: string; role: string },
  target: TargetLepasTautan
): KeputusanLepasTautan {
  if (!["SUPER_ADMIN", "ADMIN"].includes(aktor.role)) {
    return {
      boleh: false,
      status: 403,
      pesan: "Hanya admin yang bisa melepas tautan GezyLogin.",
    };
  }
  if (target.role === "SUPER_ADMIN" && aktor.role !== "SUPER_ADMIN") {
    return {
      boleh: false,
      status: 403,
      pesan: "Tautan akun Super Admin hanya bisa dilepas Super Admin lain.",
    };
  }
  if (aktor.id === target.id) {
    return {
      boleh: false,
      status: 400,
      pesan:
        "Anda tidak bisa melepas tautan akun sendiri. Minta admin lain yang melepasnya.",
    };
  }
  if (!target.gezyloginSub) {
    return {
      boleh: false,
      status: 409,
      pesan: "Akun itu tidak tertaut ke GezyLogin.",
    };
  }
  return { boleh: true };
}

/**
 * Label akun pusat untuk ditampilkan di panel Pengguna. Gezy-Web
 * hanya menyimpan sub pusat; untuk akun JIT email lokalnya penanda
 * turunan username pusat (username@sso.gezyweb.invalid), jadi
 * username pusatnya bisa ditampilkan. Selain itu sub-nya yang
 * ditampilkan apa adanya. Null = tidak tertaut.
 */
export function akunPusatLabel(
  email: string,
  gezyloginSub: string | null
): string | null {
  if (!gezyloginSub) return null;
  if (isPlaceholderEmail(email)) {
    const username = email.split("@")[0]?.trim();
    if (username) return username;
  }
  return `sub ${gezyloginSub}`;
}

/**
 * Konfirmasi dua langkah tombol Lepas tautan: klik pertama hanya
 * mempersenjatai tombol (tetap bisa diklik, label berubah meminta
 * klik lagi), klik kedua benar-benar melepas.
 */
export function langkahKonfirmasi(sudahSiap: boolean): "persenjatai" | "lepas" {
  return sudahSiap ? "lepas" : "persenjatai";
}
