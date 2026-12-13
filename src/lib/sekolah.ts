import { ambilTokenDirectory, lupakanTokenDirectory } from "./aplikasi";
import { gezyLoginConfig } from "./gezylogin";

/**
 * Nama sekolah + footer panel dari pusat GezyLogin (0.4.0).
 *
 *   GET /api/directory/school
 *   auth client_credentials scope directory:read (klien confidential
 *   gezyweb, secret yang sama dengan SSO/pengalih aplikasi di
 *   GEZYLOGIN_CLIENT_SECRET)
 *   respons: { name, footer_text }
 *
 * `footer_text` menyusul di GezyLogin 1.37.0; sebelum itu field-nya
 * belum ada dan parser memperlakukannya sebagai kosong (footer panel
 * memakai bawaan / cache terakhir), bukan kegagalan.
 *
 * Cache persisten di kolom central_* tabel SiteSettings (lihat
 * getSekolahPusat di theme.ts): pusat mati -> cache terakhir tampil;
 * belum pernah berhasil -> bawaan di bawah. Penyegaran berkala tiap
 * 1 jam dengan pola stale-while-revalidate: cache basi tetap tampil
 * seketika sambil disegarkan di latar belakang, jadi halaman publik
 * tidak pernah menggantung menunggu pusat. Hanya pengambilan pertama
 * (belum ada cache sama sekali) yang ditunggu, itu pun ber-timeout
 * dan kegagalannya di-throttle 5 menit. Secret/token tidak pernah
 * dikirim ke peramban — komponen hanya menerima nama + footer.
 */

export const NAMA_SEKOLAH_BAWAAN = "SMPN 1 Punggur";
export const FOOTER_PANEL_BAWAAN =
  "© 2026 GezyTech App · Dikembangkan oleh PakGun";

/** Umur cache sebelum disegarkan dari pusat. */
export const UMUR_CACHE_SEKOLAH_MS = 60 * 60 * 1000;
/** Jeda minimum antar percobaan yang gagal (pusat mati tidak dihantam). */
const JEDA_GAGAL_MS = 5 * 60 * 1000;
/** Hasil ter-resolve di memori: layout publik memanggil beberapa kali. */
const MEMO_MS = 60 * 1000;
const TIMEOUT_MS = 3_000;

export interface SekolahPusat {
  namaSekolah: string;
  /** Teks footer panel admin (footer_text pusat atau bawaan). */
  footerPanel: string;
  sumber: "pusat" | "cache" | "bawaan";
}

/** Baris cache persisten (kolom central_* SiteSettings). */
export interface CacheSekolah {
  namaSekolah: string;
  footerPanel: string | null;
  /** ms epoch sinkronisasi berhasil terakhir. */
  disinkronkanPada: number;
}

export interface StoreCacheSekolah {
  baca(): Promise<CacheSekolah | null>;
  simpan(cache: CacheSekolah): Promise<void>;
}

function teks(v: unknown, maks: number): string {
  return typeof v === "string" ? v.trim().slice(0, maks) : "";
}

/**
 * Normalisasi respons pusat. Bentuk kontrak { name, footer_text };
 * pembungkus { school: {...} } / { data: {...} } dan alias
 * nama/footerText diterima defensif. Tanpa nama yang valid -> null
 * (diperlakukan sebagai kegagalan, cache lama dipertahankan).
 * footer_text yang belum ada/kosong -> footerPanel null, BUKAN null
 * keseluruhan: nama tetap dipakai.
 */
export function parseSekolahPusat(
  data: unknown
): { namaSekolah: string; footerPanel: string | null } | null {
  if (!data || typeof data !== "object") return null;
  const luar = data as Record<string, unknown>;
  const dalam =
    luar.school && typeof luar.school === "object"
      ? (luar.school as Record<string, unknown>)
      : luar.data && typeof luar.data === "object"
        ? (luar.data as Record<string, unknown>)
        : luar;
  const namaSekolah = teks(dalam.name ?? dalam.nama, 191);
  if (!namaSekolah) return null;
  const footerPanel = teks(
    dalam.footer_text ?? dalam.footerText ?? dalam.footer,
    500
  );
  return { namaSekolah, footerPanel: footerPanel || null };
}

function dariCache(cache: CacheSekolah): SekolahPusat {
  return {
    namaSekolah: cache.namaSekolah,
    footerPanel: cache.footerPanel || FOOTER_PANEL_BAWAAN,
    sumber: "cache",
  };
}

const BAWAAN: SekolahPusat = {
  namaSekolah: NAMA_SEKOLAH_BAWAAN,
  footerPanel: FOOTER_PANEL_BAWAAN,
  sumber: "bawaan",
};

// ---------------------------------------------------------------------------
// Pengambilan server-side + cache
// ---------------------------------------------------------------------------

let memo: { sampai: number; data: SekolahPusat } | null = null;
let percobaanTerakhirGagalPada = Number.NEGATIVE_INFINITY;
let segarkanBerjalan: Promise<SekolahPusat | null> | null = null;

/** Untuk tes: kosongkan keadaan antar skenario. */
export function resetCacheSekolah(): void {
  memo = null;
  percobaanTerakhirGagalPada = Number.NEGATIVE_INFINITY;
  segarkanBerjalan = null;
}

export interface OpsiAmbilSekolah {
  env?: Record<string, string | undefined>;
  fetchFn?: typeof fetch;
  store: StoreCacheSekolah;
  /** Jam suntikan untuk tes cache (ms epoch). */
  sekarang?: number;
  /** Tes: tunggu penyegaran latar belakang selesai sebelum kembali. */
  tungguSegarkan?: boolean;
}

async function segarkanDariPusat(
  opts: OpsiAmbilSekolah,
  cacheLama: CacheSekolah | null,
  sekarang: number
): Promise<SekolahPusat | null> {
  const cfg = gezyLoginConfig(opts.env);
  const fetchFn = opts.fetchFn ?? fetch;
  try {
    const token = await ambilTokenDirectory(cfg, fetchFn, sekarang);
    const res = await fetchFn(`${cfg.baseUrl}/api/directory/school`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) throw new Error(`sekolah pusat ditolak: ${res.status}`);
    const parsed = parseSekolahPusat(data);
    if (!parsed) throw new Error("respons sekolah pusat tidak valid");
    const cache: CacheSekolah = {
      namaSekolah: parsed.namaSekolah,
      // footer_text belum diterbitkan pusat (pra-1.37.0): pertahankan
      // footer cache terakhir, jangan ditimpa kosong.
      footerPanel: parsed.footerPanel ?? cacheLama?.footerPanel ?? null,
      disinkronkanPada: sekarang,
    };
    // Gagal menyimpan cache tidak membatalkan data pusat yang valid.
    await opts.store.simpan(cache).catch(() => {});
    const hasil: SekolahPusat = {
      namaSekolah: cache.namaSekolah,
      footerPanel: cache.footerPanel || FOOTER_PANEL_BAWAAN,
      sumber: "pusat",
    };
    memo = { sampai: sekarang + MEMO_MS, data: hasil };
    return hasil;
  } catch {
    lupakanTokenDirectory();
    percobaanTerakhirGagalPada = sekarang;
    return null;
  }
}

/**
 * Nama sekolah + footer panel untuk ditampilkan. Tidak pernah
 * melempar: pusat mati/secret kosong/respons rusak -> cache
 * persisten terakhir, atau bawaan bila belum pernah berhasil.
 */
export async function ambilSekolahPusat(
  opts: OpsiAmbilSekolah
): Promise<SekolahPusat> {
  const sekarang = opts.sekarang ?? Date.now();
  if (memo && memo.sampai > sekarang) return memo.data;

  const cache = await opts.store.baca().catch(() => null);
  const cfg = gezyLoginConfig(opts.env);

  const perluSegarkan =
    !!cfg.clientSecret &&
    (!cache || sekarang - cache.disinkronkanPada >= UMUR_CACHE_SEKOLAH_MS) &&
    sekarang - percobaanTerakhirGagalPada >= JEDA_GAGAL_MS;

  if (!perluSegarkan) {
    const hasil = cache ? dariCache(cache) : BAWAAN;
    memo = { sampai: sekarang + MEMO_MS, data: hasil };
    return hasil;
  }

  if (!segarkanBerjalan) {
    segarkanBerjalan = segarkanDariPusat(opts, cache, sekarang).finally(
      () => {
        segarkanBerjalan = null;
      }
    );
  }

  if (cache && !opts.tungguSegarkan) {
    // Stale-while-revalidate: tampilkan cache basi seketika,
    // penyegaran berjalan di latar belakang untuk kunjungan berikut.
    const hasil = dariCache(cache);
    memo = { sampai: sekarang + MEMO_MS, data: hasil };
    return hasil;
  }

  const segar = await segarkanBerjalan;
  if (segar) return segar;
  const hasil = cache ? dariCache(cache) : BAWAAN;
  memo = { sampai: sekarang + MEMO_MS, data: hasil };
  return hasil;
}
