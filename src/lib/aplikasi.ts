import { gezyLoginConfig } from "./gezylogin";

/**
 * Pengalih aplikasi di header panel admin (0.3.0) — daftar aplikasi
 * Gezy yang boleh dibuka pengguna ini, diambil server-side dari
 * GezyLogin:
 *
 *   GET /api/directory/users/:sub/apps
 *   auth client_credentials scope directory:read (klien confidential
 *   gezyweb, secret yang sama dengan SSO di GEZYLOGIN_CLIENT_SECRET)
 *
 * Respons pusat: { sub, apps: [{ client_id, name, icon, sort_order,
 * status, href, sso_ready }] } — filter dan href sudah sama persis
 * dengan portal. Parser tetap defensif (array langsung / {apps} /
 * {data}, nama field alternatif, baris tanpa nama atau href bukan
 * http(s) dibuang) mengikuti pola klien tahap 1 (GezyPiket 1.9.0).
 *
 * Kegagalan apa pun (pusat mati, secret kosong, pengguna lokal belum
 * tertaut GezyLogin sehingga tidak punya sub) TIDAK PERNAH
 * menggagalkan halaman: hasil cadangan hanya tautan Portal
 * GezyLogin. Secret dan token tidak pernah dikirim ke peramban —
 * peramban hanya menerima nama+ikon+href dari /api/apps.
 *
 * Cache per pengguna 5 menit (keberhasilan) / 1 menit (kegagalan),
 * token client_credentials dipakai ulang sampai dekat kedaluwarsa.
 */

export interface AplikasiGezy {
  clientId: string;
  nama: string;
  /** URL gambar http(s), teks pendek (emoji), atau null. */
  ikon: string | null;
  urutan: number;
  href: string | null;
  ssoSiap: boolean;
  /** Aplikasi yang sedang dibuka (Gezy-Web) — ditandai, tidak diklik. */
  diSini: boolean;
}

export interface DaftarAplikasi {
  apps: AplikasiGezy[];
  portal: string;
  sumber: "pusat" | "cadangan";
}

export const NAMA_APLIKASI_INI = "Gezy-Web";

function teks(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

/** Hanya http(s) yang boleh jadi href/ikon — javascript: dsb dibuang. */
function urlAman(v: unknown): string | null {
  const s = teks(v);
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:"
      ? u.toString()
      : null;
  } catch {
    return null;
  }
}

function ikonAman(v: unknown): string | null {
  const s = teks(v);
  if (!s) return null;
  const url = urlAman(s);
  if (url) return url;
  // Emoji/teks sangat pendek boleh tampil apa adanya; nama ikon
  // panjang (mis. "globe") tidak dikenal di sini -> null, panel
  // memakai huruf awal nama aplikasi.
  return [...s].length <= 4 ? s : null;
}

/**
 * Normalisasi respons pusat jadi daftar siap tampil: terurut
 * sort_order lalu nama, tanpa duplikat, aplikasi ini ditandai
 * diSini (dan disisipkan bila pusat tidak mencantumkannya).
 */
export function parseDaftarAplikasi(
  data: unknown,
  clientIdSendiri: string
): AplikasiGezy[] {
  const mentah: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray((data as { apps?: unknown })?.apps)
      ? ((data as { apps: unknown[] }).apps)
      : Array.isArray((data as { data?: unknown })?.data)
        ? ((data as { data: unknown[] }).data)
        : [];
  const hasil: AplikasiGezy[] = [];
  const terlihat = new Set<string>();
  for (const baris of mentah) {
    if (!baris || typeof baris !== "object") continue;
    const b = baris as Record<string, unknown>;
    const clientId = teks(b.client_id ?? b.clientId ?? b.id);
    const nama = teks(b.name ?? b.nama);
    if (!nama) continue;
    const diSini =
      (clientId !== "" && clientId === clientIdSendiri) ||
      nama.toLowerCase() === NAMA_APLIKASI_INI.toLowerCase();
    const href = urlAman(b.href ?? b.url);
    // Aplikasi lain tanpa href aman tidak bisa diklik -> jangan tampil.
    if (!diSini && !href) continue;
    const kunci = clientId || nama.toLowerCase();
    if (terlihat.has(kunci)) continue;
    terlihat.add(kunci);
    const urutan = Number(b.sort_order ?? b.urutan);
    hasil.push({
      clientId,
      nama: diSini ? NAMA_APLIKASI_INI : nama,
      ikon: ikonAman(b.icon ?? b.ikon),
      urutan: Number.isFinite(urutan) ? urutan : 999,
      href,
      ssoSiap: b.sso_ready === true || b.ssoReady === true,
      diSini,
    });
  }
  if (!hasil.some((a) => a.diSini)) {
    hasil.push({
      clientId: clientIdSendiri,
      nama: NAMA_APLIKASI_INI,
      ikon: null,
      urutan: 999,
      href: null,
      ssoSiap: true,
      diSini: true,
    });
  }
  hasil.sort(
    (a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama, "id")
  );
  return hasil;
}

// ---------------------------------------------------------------------------
// Pengambilan server-side + cache
// ---------------------------------------------------------------------------

const CACHE_BERHASIL_MS = 5 * 60 * 1000;
const CACHE_GAGAL_MS = 60 * 1000;
/** Panel header tidak boleh menggantung lama menunggu pusat. */
const TIMEOUT_PANEL_MS = 5_000;

const cachePerPengguna = new Map<
  string,
  { sampai: number; data: DaftarAplikasi }
>();
let cacheToken: { token: string; sampai: number } | null = null;

/** Untuk tes: kosongkan cache antar skenario. */
export function resetCacheAplikasi(): void {
  cachePerPengguna.clear();
  cacheToken = null;
}

export interface OpsiAmbilAplikasi {
  env?: Record<string, string | undefined>;
  fetchFn?: typeof fetch;
  /** Jam suntikan untuk tes cache (ms epoch). */
  sekarang?: number;
}

/** Token mungkin kedaluwarsa/ditolak — jangan pakai ulang. */
export function lupakanTokenDirectory(): void {
  cacheToken = null;
}

/** Tautan Portal GezyLogin — selalu ada, juga pada hasil cadangan. */
export function portalGezyLogin(
  env: Record<string, string | undefined> = process.env
): string {
  return `${gezyLoginConfig(env).baseUrl}/portal`;
}

/**
 * Token client_credentials directory:read, dipakai bersama pengalih
 * aplikasi dan nama sekolah/footer pusat (sekolah.ts). Token cache
 * dipakai ulang sampai dekat kedaluwarsa; melempar bila ditolak.
 */
export async function ambilTokenDirectory(
  cfg: ReturnType<typeof gezyLoginConfig>,
  fetchFn: typeof fetch,
  sekarang: number
): Promise<string> {
  if (cacheToken && cacheToken.sampai > sekarang) return cacheToken.token;
  const res = await fetchFn(`${cfg.baseUrl}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      scope: "directory:read",
    }),
    signal: AbortSignal.timeout(TIMEOUT_PANEL_MS),
  });
  const body = (await res.json().catch(() => null)) as {
    access_token?: unknown;
    expires_in?: unknown;
  } | null;
  if (!res.ok || !body?.access_token) {
    throw new Error(`token directory ditolak: ${res.status}`);
  }
  const token = String(body.access_token);
  // Token Directory GezyLogin berumur 15 menit; pakai ulang sampai
  // 1 menit sebelum kedaluwarsa (atau 10 menit bila expires_in
  // tidak diterbitkan).
  const expiresIn = Number(body.expires_in);
  const umurMs =
    Number.isFinite(expiresIn) && expiresIn > 60
      ? (expiresIn - 60) * 1000
      : 10 * 60 * 1000;
  cacheToken = { token, sampai: sekarang + umurMs };
  return token;
}

/**
 * Daftar aplikasi untuk pengguna dengan sub GezyLogin ini. Tidak
 * pernah melempar: kegagalan / tanpa sub / secret kosong ->
 * { apps: [], portal, sumber: "cadangan" } sehingga panel hanya
 * menampilkan tautan Portal GezyLogin.
 */
export async function ambilDaftarAplikasi(
  sub: string | null | undefined,
  opts: OpsiAmbilAplikasi = {}
): Promise<DaftarAplikasi> {
  const cfg = gezyLoginConfig(opts.env);
  const portal = `${cfg.baseUrl}/portal`;
  const cadangan: DaftarAplikasi = { apps: [], portal, sumber: "cadangan" };
  const subBersih = teks(sub);
  if (!subBersih || !cfg.clientSecret) return cadangan;

  const sekarang = opts.sekarang ?? Date.now();
  const tersimpan = cachePerPengguna.get(subBersih);
  if (tersimpan && tersimpan.sampai > sekarang) return tersimpan.data;

  const fetchFn = opts.fetchFn ?? fetch;
  try {
    const token = await ambilTokenDirectory(cfg, fetchFn, sekarang);
    const res = await fetchFn(
      `${cfg.baseUrl}/api/directory/users/${encodeURIComponent(subBersih)}/apps`,
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(TIMEOUT_PANEL_MS),
      }
    );
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) throw new Error(`daftar aplikasi ditolak: ${res.status}`);
    const hasil: DaftarAplikasi = {
      apps: parseDaftarAplikasi(data, cfg.clientId),
      portal,
      sumber: "pusat",
    };
    cachePerPengguna.set(subBersih, {
      sampai: sekarang + CACHE_BERHASIL_MS,
      data: hasil,
    });
    return hasil;
  } catch {
    // Token mungkin kedaluwarsa/ditolak — jangan pakai ulang.
    cacheToken = null;
    cachePerPengguna.set(subBersih, {
      sampai: sekarang + CACHE_GAGAL_MS,
      data: cadangan,
    });
    return cadangan;
  }
}
