import bcrypt from "bcryptjs";
import {
  FOTO_PUSAT_MAKS_BYTES,
  keputusanFotoPusat,
  normalisasiPicture,
  tipeFotoDariBytes,
  urlFotoHeader,
} from "./foto-pusat";
import { customFetch } from "next-auth";
import type { NextAuthConfig } from "next-auth";
import type { OAuth2Config } from "next-auth/providers";

/**
 * SSO GezyLogin untuk Gezy-Web (yuva-cms) — guru/admin/superadmin
 * penuh; pengawas/kepala sekolah murni hanya lihat (VIEWER, 0.7.6).
 *
 * GezyLogin adalah IdP OAuth2 (Authorization Code + PKCE S256) di
 * https://sso.pakgun.web.id dengan endpoint /oauth/authorize,
 * /oauth/token, dan /oauth/userinfo. Userinfo mengembalikan
 * { sub, name, username, roles, school, aud, picture,
 * picture_updated_at } (foto pusat 0.7.8, kontrak GezyLogin §7i:
 * picture URL Directory, bukan tautan publik — disalin saat
 * login) — TANPA email (klaim
 * email tidak diterbitkan GezyLogin saat ini), jadi email akun lokal
 * hasil JIT biasanya email penanda lokal dari username (lihat
 * placeholderEmail). Bila suatu saat userinfo memuat email asli,
 * email itu dipakai.
 *
 * Dua penyesuaian terhadap Auth.js bawaan, keduanya karena redirect
 * URI yang terdaftar di GezyLogin adalah /auth/callback (bukan
 * /api/auth/callback/gezylogin bawaan Auth.js):
 *
 * 1. `authorization.params.redirect_uri` menimpa redirect_uri pada URL
 *    authorize (Auth.js menggabungkan params provider sesudah nilai
 *    bawaannya), sehingga GezyLogin menerima redirect_uri terdaftar.
 * 2. Pada penukaran code, Auth.js/oauth4webapi selalu mengirim
 *    redirect_uri bawaan (/api/auth/callback/gezylogin), padahal
 *    GezyLogin mewajibkan redirect_uri token sama persis dengan yang
 *    dipakai saat authorize. Karena itu request token dilewatkan
 *    `customFetch` yang menulis ulang redirect_uri (dan memastikan
 *    client_id/client_secret sesuai pola public/confidential).
 *    Callback yang tiba di /auth/callback diteruskan apa adanya
 *    (query code/state + cookie PKCE/state) ke handler Auth.js oleh
 *    src/app/auth/callback/route.ts.
 *
 * id_token GezyLogin ditandatangani HS256 dengan secret pusat yang
 * tidak dimiliki klien, dan oauth4webapi menolak alg HS256 secara
 * bawaan. Identitas diambil dari /oauth/userinfo (pola yang sama
 * dengan klien Gezy lain), jadi id_token dibuang lewat
 * `token.conform` sebelum diproses Auth.js — bukan diverifikasi
 * setengah-setengah.
 */

// ---------------------------------------------------------------------------
// Konfigurasi (env; dibaca tiap kali dipanggil supaya tes bisa menimpa)
// ---------------------------------------------------------------------------

export interface GezyLoginConfig {
  baseUrl: string;
  clientId: string;
  /** Kosong = klien public (PKCE saja). Terisi = klien confidential,
   * secret dikirim pada penukaran code (client_secret_post). */
  clientSecret: string;
  /** Harus sama persis dengan redirect URI terdaftar di GezyLogin. */
  redirectUri: string;
}

/**
 * Origin publik aplikasi (tanpa path), untuk base URL Auth.js.
 *
 * Di belakang nginx, request yang tiba di aplikasi terbaca
 * http://localhost:3002, sedangkan signIn() Auth.js membangun URL
 * dari x-forwarded-proto/x-forwarded-host sehingga melihat
 * https://site.smpn1punggur.web.id. Perbedaan protokol itu membuat
 * nama cookie state/PKCE tidak konsisten: signin memasang
 * __Secure-authjs.state, callback mencari authjs.state, cookie
 * "hilang" dan Auth.js melempar InvalidCheck (state value could
 * not be parsed) lalu mengalihkan galat ke localhost. Karena itu
 * origin publik ditetapkan eksplisit dari env, bukan ditebak dari
 * request upstream.
 */
export function publicOrigin(
  env: Record<string, string | undefined> = process.env
): string | null {
  const candidates = [
    env.AUTH_URL,
    env.NEXTAUTH_URL,
    env.NEXT_PUBLIC_SITE_URL,
    env.GEZYLOGIN_PUBLIC_URL,
    env.GEZYLOGIN_REDIRECT_URI,
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return new URL(candidate).origin;
    } catch {
      // Nilai env rusak: coba kandidat berikutnya, jangan jatuhkan login.
    }
  }
  return null;
}

/**
 * Cookie aman (__Secure-*) hanya bila origin publik https. Dev lokal
 * http tetap memakai cookie biasa; tanpa env origin sama sekali,
 * kembalikan undefined agar Auth.js memutuskan dari request.
 */
export function useSecureCookies(
  env: Record<string, string | undefined> = process.env
): boolean | undefined {
  const origin = publicOrigin(env);
  if (!origin) return undefined;
  return origin.startsWith("https://");
}

export function gezyLoginConfig(
  env: Record<string, string | undefined> = process.env
): GezyLoginConfig {
  const baseUrl = (env.GEZYLOGIN_BASE_URL ?? "https://sso.pakgun.web.id").replace(
    /\/$/,
    ""
  );
  const clientId = env.GEZYLOGIN_CLIENT_ID ?? "gezyweb";
  const clientSecret = env.GEZYLOGIN_CLIENT_SECRET ?? "";
  const publicBaseUrl = (
    env.GEZYLOGIN_PUBLIC_URL ??
    env.NEXT_PUBLIC_SITE_URL ??
    "https://site.smpn1punggur.web.id"
  ).replace(/\/$/, "");
  const redirectUri =
    env.GEZYLOGIN_REDIRECT_URI ?? `${publicBaseUrl}/auth/callback`;
  return { baseUrl, clientId, clientSecret, redirectUri };
}

// ---------------------------------------------------------------------------
// Pemetaan peran & email (murni, tanpa DB — mudah diuji)
// ---------------------------------------------------------------------------

export type LocalRole = "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "VIEWER";

/**
 * Peran GezyLogin -> peran lokal. Guru/admin/superadmin masuk penuh;
 * pengawas/kepala sekolah MURNI (tanpa peran penulis di atas) masuk
 * sebagai VIEWER hanya lihat (0.7.6, keputusan Pak Gun 23 Des 2026:
 * pengawas boleh melihat panel, tidak mengubah isi situs). Guru yang
 * merangkap pengawas/kepsek tetap EDITOR penuh karena peran penulis
 * diperiksa lebih dulu. Murid/ortu murni menghasilkan null dan login
 * ditolak. GezyLogin sendiri sudah menegakkan allowed_roles klien
 * gezyweb di /oauth/authorize — ini pertahanan lapis kedua.
 */
export function mapGezyLoginRoles(roles: unknown): LocalRole | null {
  const list = Array.isArray(roles) ? roles.map(String) : [];
  if (list.includes("superadmin")) return "SUPER_ADMIN";
  if (list.includes("admin")) return "ADMIN";
  if (list.includes("guru")) return "EDITOR";
  if (list.includes("pengawas") || list.includes("kepala_sekolah")) {
    return "VIEWER";
  }
  return null;
}

/**
 * Keputusan peran saat login SSO: peran lokal mengikuti pusat
 * (naik/turun, termasuk EDITOR -> VIEWER bila peran guru dicabut dan
 * tinggal pengawas murni, dan VIEWER -> EDITOR bila kini guru),
 * dengan dua pengecualian supaya admin lokal tidak kehilangan akses
 * hanya karena peran pusatnya lebih rendah:
 * - SUPER_ADMIN lokal tidak pernah diturunkan oleh login SSO.
 * - ADMIN lokal tidak diturunkan jadi VIEWER (admin yang dibuat
 *   lokal lalu ditautkan tetap admin walau peran pusatnya pengawas
 *   murni; penurunan ADMIN -> EDITOR mengikuti pusat seperti semula).
 * Kenaikan peran dari pusat selalu diikuti.
 */
export function resolveLocalRole(
  current: LocalRole,
  fromCenter: LocalRole
): LocalRole {
  if (current === "SUPER_ADMIN" && fromCenter !== "SUPER_ADMIN") {
    return "SUPER_ADMIN";
  }
  if (current === "ADMIN" && fromCenter === "VIEWER") {
    return "ADMIN";
  }
  return fromCenter;
}

/** Email penanda/kosong/tidak valid -> bukan email asli pusat. */
export function isPlaceholderEmail(email: unknown): boolean {
  if (typeof email !== "string") return true;
  const value = email.trim().toLowerCase();
  if (!value || /\s/.test(value)) return true;
  const at = value.lastIndexOf("@");
  if (at <= 0 || at === value.length - 1) return true;
  const domain = value.slice(at + 1);
  if (!domain.includes(".")) return true;
  if (domain.endsWith(".invalid") || domain.endsWith(".local")) return true;
  if (domain.startsWith("sso.")) return true;
  return false;
}

/**
 * Email lokal unik untuk akun JIT tanpa email pusat, diturunkan dari
 * username GezyLogin (unik di pusat). Domain .invalid memastikan
 * email ini tidak pernah terkirim ke mana pun dan dikenali sebagai
 * penanda oleh isPlaceholderEmail.
 */
export function placeholderEmail(username: string, sub: string): string {
  const clean = (value: string) =>
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^[._-]+|[._-]+$/g, "");
  const local = clean(username) || `pengguna-${clean(sub) || "sso"}`;
  return `${local}@sso.gezyweb.invalid`;
}

// ---------------------------------------------------------------------------
// JIT / penautan akun lokal (store disuntik supaya bisa diuji tanpa DB)
// ---------------------------------------------------------------------------

export interface GezyLoginProfile {
  sub: string;
  name?: string;
  username?: string;
  roles?: string[];
  school?: string;
  aud?: string;
  /**
   * Status akun pusat. Userinfo GezyLogin saat ini TIDAK menerbitkan
   * klaim ini — akun nonaktif ditolak pusat sendiri saat login/
   * authorize/penukaran code, jadi JIT di sini normalnya tidak
   * pernah melihatnya. Dibaca sebagai pertahanan lapis kedua
   * (0.7.3, pola GezyRaport 1.1.3): bila klaim ini kelak ada dan
   * bernilai "nonaktif", login ditolak sebelum akun lokal dibuat.
   */
  status?: string;
  /** Tidak diterbitkan GezyLogin saat ini; dibaca bila suatu saat ada. */
  email?: string;
  /** Klaim foto pusat (0.7.8): URL Directory atau null; absen =
   * pusat lama, salinan tersimpan tidak disentuh. */
  picture?: string | null;
  picture_updated_at?: string | null;
}

export interface LocalUserRecord {
  id: string;
  email: string;
  name: string | null;
  role: LocalRole;
  gezyloginSub: string | null;
  /** Versi sesi (0.7.2): dinaikkan untuk mencabut sesi JWT pengguna. */
  sessionVersion: number;
  deletedAt: Date | null;
  /** Salinan foto pusat (0.7.8) tanpa membaca blob-nya. */
  punyaFotoPusat?: boolean;
  fotoPusatUpdatedAt?: string | null;
}

export interface GezyLoginUserStore {
  findBySub(sub: string): Promise<LocalUserRecord | null>;
  findByEmail(email: string): Promise<LocalUserRecord | null>;
  findById(id: string): Promise<LocalUserRecord | null>;
  create(data: {
    email: string;
    passwordHash: string;
    name: string | null;
    role: LocalRole;
    gezyloginSub: string;
  }): Promise<LocalUserRecord>;
  update(
    id: string,
    data: Partial<{
      email: string;
      name: string | null;
      role: LocalRole;
      gezyloginSub: string;
      /** Dinaikkan untuk mencabut sesi JWT (0.7.2/0.7.3). */
      sessionVersion: number;
      /** Salinan foto pusat (0.7.8). */
      centralPictureUrl: string | null;
      fotoPusat: Buffer | null;
      fotoPusatTipe: string | null;
      fotoPusatUpdatedAt: string | null;
      fotoPusatAda: boolean;
    }>
  ): Promise<LocalUserRecord>;
}

export type ResolveResult =
  | { ok: true; user: LocalUserRecord; created: boolean; linked: boolean }
  | {
      ok: false;
      reason: "role" | "deleted" | "conflict" | "invalid-profile" | "nonaktif";
    };

async function randomPasswordHash(): Promise<string> {
  // Kata sandi acak yang tidak pernah diketahui siapa pun: akun JIT
  // hanya bisa masuk lewat SSO sampai admin mengatur kata sandi lokal.
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const secret = Buffer.from(bytes).toString("base64url");
  return bcrypt.hash(secret, 10);
}

/**
 * Tentukan akun lokal untuk satu profil GezyLogin yang sudah lolos
 * penukaran code + userinfo:
 *
 * - Status pusat "nonaktif" (klaim status, 0.7.3) -> ditolak
 *   ("nonaktif") SEBELUM akun lokal dibuat/ditautkan; akun lokal
 *   yang sudah tertaut sub itu sesinya dicabut (sessionVersion
 *   dinaikkan). Gezy-Web tidak punya sinkronisasi Directory, jadi
 *   inilah padanan "sudah ada lokal ditandai nonaktif + sesi
 *   dicabut" di jalur JIT — tanpa kolom status lokal baru.
 * - Peran murid/ortu/lainnya -> ditolak ("role").
 * - Cocok gezylogin_sub -> akun itu dipakai; peran mengikuti pusat
 *   (dengan pengecualian SUPER_ADMIN lokal), nama diperbarui, email
 *   penanda diganti email pusat asli bila kini tersedia dan bebas.
 * - Belum tertaut tetapi email pusat asli cocok dengan akun lokal ->
 *   akun lokal itu ditautkan (gezylogin_sub diisi), kecuali akun itu
 *   sudah tertaut ke sub lain -> ditolak ("conflict", tidak merebut).
 * - Akun lokal terhapus (deletedAt terisi) -> ditolak ("deleted"),
 *   tidak dibuatkan akun baru diam-diam.
 * - Selain itu -> akun lokal baru (JIT) dengan peran hasil pemetaan,
 *   email pusat asli atau email penanda unik dari username, dan kata
 *   sandi acak tak terpakai (hash bcrypt).
 */
export async function resolveGezyLoginUser(
  profile: GezyLoginProfile,
  store: GezyLoginUserStore
): Promise<ResolveResult> {
  const sub = typeof profile.sub === "string" ? profile.sub.trim() : "";
  if (!sub) return { ok: false, reason: "invalid-profile" };

  const username = (profile.username ?? "").trim();
  const name = (profile.name ?? "").trim() || username || null;
  const centerEmail = isPlaceholderEmail(profile.email)
    ? null
    : profile.email!.trim().toLowerCase();

  // Akun pusat nonaktif: jangan masuk, jangan dibuatkan/ditautkan
  // akun lokal. Yang sudah tertaut sub ini dicabut sesinya; baris
  // lokal yang hanya cocok email (belum tertaut) tidak disentuh —
  // penautan tidak boleh lahir dari akun yang sedang nonaktif.
  if (profile.status === "nonaktif") {
    const linked = await store.findBySub(sub);
    if (linked && !linked.deletedAt) {
      await store.update(linked.id, {
        sessionVersion: linked.sessionVersion + 1,
      });
    }
    return { ok: false, reason: "nonaktif" };
  }

  const mappedRole = mapGezyLoginRoles(profile.roles);
  if (!mappedRole) return { ok: false, reason: "role" };

  const applyCenterData = async (
    existing: LocalUserRecord,
    linked: boolean
  ): Promise<ResolveResult> => {
    if (existing.deletedAt) return { ok: false, reason: "deleted" };
    const data: Parameters<GezyLoginUserStore["update"]>[1] = {
      role: resolveLocalRole(existing.role, mappedRole),
    };
    if (linked) data.gezyloginSub = sub;
    if (name && name !== existing.name) data.name = name;
    // Email lokal yang sudah asli tidak ditimpa; hanya penanda yang
    // diganti email pusat asli, dan hanya bila email itu bebas.
    if (centerEmail && isPlaceholderEmail(existing.email)) {
      const owner = await store.findByEmail(centerEmail);
      if (!owner || owner.id === existing.id) data.email = centerEmail;
    }
    const user = await store.update(existing.id, data);
    return { ok: true, user, created: false, linked };
  };

  const bySub = await store.findBySub(sub);
  if (bySub) return applyCenterData(bySub, false);

  if (centerEmail) {
    const byEmail = await store.findByEmail(centerEmail);
    if (byEmail) {
      if (byEmail.deletedAt) return { ok: false, reason: "deleted" };
      if (byEmail.gezyloginSub && byEmail.gezyloginSub !== sub) {
        return { ok: false, reason: "conflict" };
      }
      return applyCenterData(byEmail, true);
    }
  }

  // JIT: email pusat asli bila ada, selain itu penanda unik dari
  // username (tabrakan sanitasi username diselesaikan sufiks -2, -3…).
  let email = centerEmail ?? placeholderEmail(username, sub);
  if (!centerEmail) {
    const [localPart, domain] = email.split("@");
    for (let attempt = 2; await store.findByEmail(email); attempt++) {
      email = `${localPart}-${attempt}@${domain}`;
    }
  }

  const user = await store.create({
    email,
    passwordHash: await randomPasswordHash(),
    name,
    role: mappedRole,
    gezyloginSub: sub,
  });
  return { ok: true, user, created: true, linked: false };
}

/**
 * Salin foto pusat saat login SSO (0.7.8, kontrak GezyLogin §7i).
 * Gezy-Web tanpa sinkronisasi Directory, jadi inilah satu-satunya
 * penarikan salinan: picture diambil server-ke-server dengan token
 * pengguna sendiri (foto sendiri boleh dibaca), disimpan di akun
 * lokal, lalu disajikan /api/admin/foto-saya ke pemilik sesi.
 * Klaim absen (pusat lama) tidak menyentuh apa pun; picture null
 * sesudah pernah berfoto menghapus salinan; foto lokal lama utuh
 * selama pengguna belum mengatur foto di pusat. Gagal salin tidak
 * menggagalkan login — login berikutnya mencoba lagi.
 * Mengembalikan keadaan foto sesudahnya untuk sesi/JWT.
 */
export async function salinFotoPusatSaatLogin(
  store: GezyLoginUserStore,
  lokal: { id: string; punyaFotoPusat?: boolean; fotoPusatUpdatedAt?: string | null },
  profile: GezyLoginProfile,
  accessToken: string | undefined,
  baseUrl: string,
  fetchFn: typeof fetch = fetch
): Promise<{ punyaFotoPusat: boolean; fotoPusatUpdatedAt: string | null }> {
  const keadaan = {
    punyaFotoPusat: Boolean(lokal.punyaFotoPusat),
    fotoPusatUpdatedAt: lokal.fotoPusatUpdatedAt ?? null,
  };
  const klaim = normalisasiPicture(profile.picture, baseUrl);
  if (!klaim.adaKlaim) return keadaan;
  const updatedAt =
    typeof profile.picture_updated_at === "string"
      ? profile.picture_updated_at
      : null;
  const keputusan = keputusanFotoPusat({
    hasPhoto: klaim.url !== null,
    photoUpdatedAt: updatedAt,
    punyaSalinan: keadaan.punyaFotoPusat,
    tersimpanUpdatedAt: keadaan.fotoPusatUpdatedAt,
  });
  try {
    if (keputusan === "ambil" && klaim.url && accessToken) {
      const res = await fetchFn(klaim.url, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) return keadaan;
      const bytes = new Uint8Array(await res.arrayBuffer());
      const tipe =
        bytes.byteLength <= FOTO_PUSAT_MAKS_BYTES
          ? tipeFotoDariBytes(bytes)
          : null;
      if (!tipe) return keadaan;
      await store.update(lokal.id, {
        centralPictureUrl: klaim.url,
        fotoPusat: Buffer.from(bytes),
        fotoPusatTipe: tipe,
        fotoPusatUpdatedAt: updatedAt,
        fotoPusatAda: true,
      });
      return { punyaFotoPusat: true, fotoPusatUpdatedAt: updatedAt };
    }
    if (keputusan === "hapus") {
      await store.update(lokal.id, {
        centralPictureUrl: null,
        fotoPusat: null,
        fotoPusatTipe: null,
        fotoPusatUpdatedAt: updatedAt,
        fotoPusatAda: false,
      });
      return { punyaFotoPusat: false, fotoPusatUpdatedAt: updatedAt };
    }
    await store.update(lokal.id, { centralPictureUrl: klaim.url });
  } catch {
    /* login tetap jalan; login berikutnya menyalin foto */
  }
  return keadaan;
}

// ---------------------------------------------------------------------------
// Provider Auth.js
// ---------------------------------------------------------------------------

/** Buang id_token HS256 dari respons token (identitas dari userinfo). */
export async function stripIdToken(response: Response): Promise<Response> {
  const json = (await response
    .clone()
    .json()
    .catch(() => null)) as Record<string, unknown> | null;
  if (!json || !("id_token" in json)) return response;
  const rest = { ...json };
  delete rest.id_token;
  return new Response(JSON.stringify(rest), {
    status: response.status,
    headers: { "content-type": "application/json" },
  });
}

/**
 * Fetch khusus provider: hanya request POST ke /oauth/token yang
 * diubah — redirect_uri ditulis ulang ke URI terdaftar /auth/callback
 * dan client_id/client_secret dipastikan sesuai pola klien. Request
 * lain (userinfo) diteruskan apa adanya.
 */
export function gezyLoginFetch(
  cfg: GezyLoginConfig,
  fetchFn: typeof fetch = fetch
): typeof fetch {
  const tokenUrl = `${cfg.baseUrl}/oauth/token`;
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const method = (init?.method ?? "GET").toUpperCase();
    if (url === tokenUrl && method === "POST" && init?.body) {
      const body = new URLSearchParams(init.body as string);
      body.set("redirect_uri", cfg.redirectUri);
      if (!body.has("client_id")) body.set("client_id", cfg.clientId);
      if (cfg.clientSecret && !body.has("client_secret")) {
        body.set("client_secret", cfg.clientSecret);
      }
      return fetchFn(input, { ...init, body });
    }
    return fetchFn(input, init);
  }) as typeof fetch;
}

export function gezyLoginProvider(
  cfg: GezyLoginConfig = gezyLoginConfig(),
  fetchFn: typeof fetch = fetch
): OAuth2Config<GezyLoginProfile> {
  return {
    id: "gezylogin",
    name: "GezyLogin",
    type: "oauth",
    clientId: cfg.clientId,
    // Klien public tidak punya secret; Auth.js tidak boleh mengirim
    // secret kosong. Bila env secret terisi (klien confidential),
    // secret dikirim via client_secret_post.
    clientSecret: cfg.clientSecret || undefined,
    authorization: {
      url: `${cfg.baseUrl}/oauth/authorize`,
      params: {
        scope: "openid",
        // Menimpa redirect_uri bawaan Auth.js dengan yang terdaftar.
        redirect_uri: cfg.redirectUri,
      },
    },
    token: {
      url: `${cfg.baseUrl}/oauth/token`,
      conform: stripIdToken,
    },
    userinfo: `${cfg.baseUrl}/oauth/userinfo`,
    checks: ["pkce", "state"],
    client: {
      token_endpoint_auth_method: cfg.clientSecret
        ? "client_secret_post"
        : "none",
    },
    profile(profile) {
      const sub = String(profile.sub ?? "");
      const username = String(profile.username ?? "");
      return {
        id: sub,
        name: profile.name || username || null,
        email: isPlaceholderEmail(profile.email)
          ? placeholderEmail(username, sub)
          : profile.email!.trim().toLowerCase(),
        role: mapGezyLoginRoles(profile.roles) ?? "",
      };
    },
    // customFetch harus lewat `options` agar diambil parseProviders
    // Auth.js (kunci symbol tidak ikut ter-merge dari objek provider).
    options: {
      [customFetch]: gezyLoginFetch(cfg, fetchFn),
    },
  };
}

// ---------------------------------------------------------------------------
// Penerusan callback /auth/callback -> handler Auth.js
// ---------------------------------------------------------------------------

/**
 * Bangun request setara untuk handler Auth.js dari request yang tiba
 * di /auth/callback: path diganti /api/auth/callback/gezylogin,
 * query (code/state/error) dan header (termasuk cookie PKCE/state)
 * diteruskan apa adanya. Respons handler (redirect ke callbackUrl +
 * Set-Cookie sesi) dikembalikan ke browser tanpa diubah.
 */
export function buildCallbackForwardRequest(
  request: Request,
  env: Record<string, string | undefined> = process.env
): Request {
  const incoming = new URL(request.url);
  // Origin publik eksplisit (AUTH_URL/NEXT_PUBLIC_SITE_URL/redirect
  // terdaftar) mengalahkan origin upstream nginx (localhost:3002);
  // header forwarded hanya cadangan bila env belum diatur.
  const forwardedHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const origin =
    publicOrigin(env) ??
    (forwardedHost && forwardedProto
      ? `${forwardedProto.split(",")[0].trim()}://${forwardedHost.split(",")[0].trim()}`
      : incoming.origin);
  const url = new URL(
    `/api/auth/callback/gezylogin${incoming.search}`,
    origin
  );
  return new Request(url, {
    method: request.method,
    headers: request.headers,
  });
}

// ---------------------------------------------------------------------------
// Callback Auth.js (signIn = JIT/penautan, jwt = sesi menunjuk akun lokal)
// ---------------------------------------------------------------------------

export function gezyLoginCallbacks(
  store: GezyLoginUserStore
): Pick<NonNullable<NextAuthConfig["callbacks"]>, "signIn" | "jwt"> {
  return {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "gezylogin") {
        return true;
      }
      // JIT / tautkan akun lokal. Mengembalikan false membuat Auth.js
      // mengalihkan ke /login?error=AccessDenied dengan pesan jelas
      // di halaman login (mis. peran murid/ortu, akun lokal terhapus).
      const result = await resolveGezyLoginUser(
        profile as GezyLoginProfile,
        store
      );
      if (!result.ok) {
        return false;
      }
      user.id = result.user.id;
      user.email = result.user.email;
      user.name = result.user.name;
      user.role = result.user.role;
      return true;
    },
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "gezylogin") {
        // Sesi harus menunjuk akun lokal hasil JIT/penautan, bukan sub
        // pusat atau id acak bawaan Auth.js tanpa adapter.
        const sub = (profile as GezyLoginProfile | undefined)?.sub;
        const local = sub ? await store.findBySub(String(sub)) : null;
        if (local && !local.deletedAt) {
          token.sub = local.id;
          token.email = local.email;
          token.name = local.name;
          token.role = local.role;
          token.sv = local.sessionVersion;
          // Foto pusat (0.7.8): salin dari klaim picture sekarang;
          // sesi hanya membawa URL salinan lokal, bukan URL pusat.
          const foto = await salinFotoPusatSaatLogin(
            store,
            local,
            (profile ?? {}) as GezyLoginProfile,
            account.access_token,
            gezyLoginConfig().baseUrl
          );
          token.foto_url = urlFotoHeader({
            punyaSalinan: foto.punyaFotoPusat,
            salinanUpdatedAt: foto.fotoPusatUpdatedAt,
          }).foto_url;
        } else if (user) {
          token.role = user.role;
        }
      } else if (user) {
        // Login kata sandi lokal: cap versi sesi akun saat ini.
        token.role = user.role;
        token.sv = user.sessionVersion ?? 0;
        token.foto_url = (user as { foto_url?: string | null }).foto_url ?? null;
      } else if (token.sub) {
        // Sesi berjalan: cocokkan dengan akun lokal. Mengembalikan
        // null membuat Auth.js membatalkan sesi + membersihkan cookie
        // — inilah pencabutan sesi saat admin melepas tautan SSO
        // (session_version dinaikkan, token lama berangka lebih kecil
        // ditolak), sekaligus menutup sesi akun yang sudah dihapus.
        // Token sebelum 0.7.2 tidak punya cap sv dan dianggap 0,
        // jadi deploy tidak mengeluarkan semua orang.
        try {
          const local = await store.findById(token.sub);
          if (
            !local ||
            local.deletedAt ||
            (token.sv ?? 0) !== local.sessionVersion
          ) {
            return null;
          }
          // Peran/nama/email mengikuti akun lokal terkini, bukan
          // salinan lama di token.
          token.role = local.role;
          token.name = local.name;
          token.email = local.email;
          token.foto_url = urlFotoHeader({
            punyaSalinan: Boolean(local.punyaFotoPusat),
            salinanUpdatedAt: local.fotoPusatUpdatedAt ?? null,
          }).foto_url;
        } catch {
          // Database sedang gangguan: jangan keluarkan semua orang
          // permanen hanya karena satu pemeriksaan gagal; pencabutan
          // berlaku lagi begitu database pulih.
        }
      }
      return token;
    },
  };
}
