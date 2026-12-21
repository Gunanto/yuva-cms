import { describe, expect, test } from "bun:test";
import bcrypt from "bcryptjs";
// @auth/core adalah dependensi next-auth; dipakai di sini untuk menguji
// alur Auth.js sungguhan (signin -> authorize -> callback -> sesi)
// tanpa Next.js dan tanpa database.
import { Auth } from "@auth/core";
import {
  buildCallbackForwardRequest,
  gezyLoginCallbacks,
  gezyLoginConfig,
  gezyLoginFetch,
  gezyLoginProvider,
  isPlaceholderEmail,
  mapGezyLoginRoles,
  placeholderEmail,
  publicOrigin,
  resolveGezyLoginUser,
  resolveLocalRole,
  stripIdToken,
  useSecureCookies,
  type GezyLoginUserStore,
  type LocalRole,
  type LocalUserRecord,
} from "./gezylogin";

// ---------------------------------------------------------------------------
// Store palsu di memori
// ---------------------------------------------------------------------------

interface StoredUser extends LocalUserRecord {
  passwordHash: string;
}

function fakeStore(seed: StoredUser[] = []) {
  const users = [...seed];
  let seq = 0;
  const store: GezyLoginUserStore = {
    async findBySub(sub) {
      return users.find((u) => u.gezyloginSub === sub) ?? null;
    },
    async findByEmail(email) {
      return users.find((u) => u.email === email) ?? null;
    },
    async findById(id) {
      return users.find((u) => u.id === id) ?? null;
    },
    async create(data) {
      const user: StoredUser = {
        id: `lokal-${++seq}`,
        email: data.email,
        name: data.name,
        role: data.role,
        gezyloginSub: data.gezyloginSub,
        sessionVersion: 0,
        deletedAt: null,
        passwordHash: data.passwordHash,
      };
      users.push(user);
      return user;
    },
    async update(id, data) {
      const user = users.find((u) => u.id === id)!;
      Object.assign(user, data);
      return user;
    },
  };
  return { store, users };
}

function seedUser(partial: Partial<StoredUser>): StoredUser {
  return {
    id: "lokal-seed",
    email: "seed@example.com",
    name: "Seed",
    role: "EDITOR" as LocalRole,
    gezyloginSub: null,
    sessionVersion: 0,
    deletedAt: null,
    passwordHash: "$2a$10$seedseedseedseedseedseedseedseedseedseedse",
    ...partial,
  };
}

// ---------------------------------------------------------------------------
// Pemetaan peran & email
// ---------------------------------------------------------------------------

describe("mapGezyLoginRoles", () => {
  test("guru/admin/superadmin terpetakan, tertinggi menang", () => {
    expect(mapGezyLoginRoles(["guru"])).toBe("EDITOR");
    expect(mapGezyLoginRoles(["admin"])).toBe("ADMIN");
    expect(mapGezyLoginRoles(["superadmin"])).toBe("SUPER_ADMIN");
    expect(mapGezyLoginRoles(["guru", "admin"])).toBe("ADMIN");
    expect(mapGezyLoginRoles(["guru", "superadmin"])).toBe("SUPER_ADMIN");
  });

  test("murid/ortu/peran lain ditolak", () => {
    expect(mapGezyLoginRoles(["murid"])).toBeNull();
    expect(mapGezyLoginRoles(["ortu"])).toBeNull();
    expect(mapGezyLoginRoles(["murid", "ortu"])).toBeNull();
    expect(mapGezyLoginRoles([])).toBeNull();
    expect(mapGezyLoginRoles(undefined)).toBeNull();
  });
});

describe("resolveLocalRole", () => {
  test("peran mengikuti pusat, kecuali SUPER_ADMIN lokal tidak diturunkan", () => {
    expect(resolveLocalRole("EDITOR", "ADMIN")).toBe("ADMIN");
    expect(resolveLocalRole("ADMIN", "EDITOR")).toBe("EDITOR");
    expect(resolveLocalRole("EDITOR", "SUPER_ADMIN")).toBe("SUPER_ADMIN");
    expect(resolveLocalRole("SUPER_ADMIN", "EDITOR")).toBe("SUPER_ADMIN");
    expect(resolveLocalRole("SUPER_ADMIN", "ADMIN")).toBe("SUPER_ADMIN");
    expect(resolveLocalRole("SUPER_ADMIN", "SUPER_ADMIN")).toBe("SUPER_ADMIN");
  });
});

describe("email penanda", () => {
  test("kosong/penanda/tidak valid dikenali", () => {
    for (const email of [
      undefined,
      "",
      "  ",
      "bukan-email",
      "guru@sso.gezyweb.invalid",
      "guru@contoh.invalid",
      "guru@server.local",
      "guru@sso.gezyteach.invalid",
    ]) {
      expect(isPlaceholderEmail(email)).toBe(true);
    }
    expect(isPlaceholderEmail("guru@smpn1punggur.web.id")).toBe(false);
    expect(isPlaceholderEmail("Gunanto1010@Gmail.com")).toBe(false);
  });

  test("placeholderEmail dari username, disanitasi", () => {
    expect(placeholderEmail("19680101", "42")).toBe(
      "19680101@sso.gezyweb.invalid"
    );
    expect(placeholderEmail("Bu Guru!", "42")).toBe(
      "bu-guru@sso.gezyweb.invalid"
    );
    expect(placeholderEmail("", "42")).toBe(
      "pengguna-42@sso.gezyweb.invalid"
    );
  });
});

describe("gezyLoginConfig", () => {
  test("bawaan produksi", () => {
    const cfg = gezyLoginConfig({});
    expect(cfg.baseUrl).toBe("https://sso.pakgun.web.id");
    expect(cfg.clientId).toBe("gezyweb");
    expect(cfg.clientSecret).toBe("");
    expect(cfg.redirectUri).toBe(
      "https://site.smpn1punggur.web.id/auth/callback"
    );
  });

  test("env menimpa, redirect mengikuti NEXT_PUBLIC_SITE_URL", () => {
    const cfg = gezyLoginConfig({
      NEXT_PUBLIC_SITE_URL: "https://site.smpn1punggur.web.id/",
      GEZYLOGIN_CLIENT_SECRET: "rahasia-uji",
    });
    expect(cfg.redirectUri).toBe(
      "https://site.smpn1punggur.web.id/auth/callback"
    );
    expect(cfg.clientSecret).toBe("rahasia-uji");
    const custom = gezyLoginConfig({
      GEZYLOGIN_REDIRECT_URI: "http://localhost:3000/auth/callback",
    });
    expect(custom.redirectUri).toBe("http://localhost:3000/auth/callback");
  });
});

// ---------------------------------------------------------------------------
// JIT / penautan
// ---------------------------------------------------------------------------

describe("resolveGezyLoginUser", () => {
  test("JIT guru tanpa email pusat: EDITOR + email penanda + sandi acak", async () => {
    const { store, users } = fakeStore();
    const result = await resolveGezyLoginUser(
      { sub: "101", name: "Bu Guru", username: "19800101", roles: ["guru"] },
      store
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.created).toBe(true);
    expect(result.user.role).toBe("EDITOR");
    expect(result.user.email).toBe("19800101@sso.gezyweb.invalid");
    expect(result.user.gezyloginSub).toBe("101");
    // Kata sandi JIT adalah hash bcrypt dari nilai acak tak terpakai.
    expect(users[0].passwordHash).toMatch(/^\$2[aby]\$/);
    expect(await bcrypt.compare("19800101", users[0].passwordHash)).toBe(false);
    expect(await bcrypt.compare("password", users[0].passwordHash)).toBe(false);
  });

  test("JIT admin/superadmin dengan email pusat asli memakai email itu", async () => {
    const { store } = fakeStore();
    const admin = await resolveGezyLoginUser(
      {
        sub: "102",
        name: "Pak Admin",
        username: "pakadmin",
        roles: ["admin"],
        email: "Admin@SMPN1Punggur.web.id",
      },
      store
    );
    expect(admin.ok && admin.user.role).toBe("ADMIN");
    expect(admin.ok && admin.user.email).toBe("admin@smpn1punggur.web.id");

    const superadmin = await resolveGezyLoginUser(
      { sub: "103", username: "pakgun", roles: ["superadmin"] },
      store
    );
    expect(superadmin.ok && superadmin.user.role).toBe("SUPER_ADMIN");
  });

  test("murid dan ortu ditolak, tidak ada akun dibuat", async () => {
    const { store, users } = fakeStore();
    for (const roles of [["murid"], ["ortu"], []]) {
      const result = await resolveGezyLoginUser(
        { sub: "201", username: "murid1", roles },
        store
      );
      expect(result).toEqual({ ok: false, reason: "role" });
    }
    expect(users).toHaveLength(0);
  });

  test("login ulang cocok sub: peran mengikuti pusat, nama diperbarui", async () => {
    const { store } = fakeStore();
    await resolveGezyLoginUser(
      { sub: "104", name: "Nama Lama", username: "guru1", roles: ["guru"] },
      store
    );
    const again = await resolveGezyLoginUser(
      { sub: "104", name: "Nama Baru", username: "guru1", roles: ["admin"] },
      store
    );
    expect(again.ok && again.created).toBe(false);
    expect(again.ok && again.user.role).toBe("ADMIN");
    expect(again.ok && again.user.name).toBe("Nama Baru");
  });

  test("SUPER_ADMIN lokal tidak diturunkan login guru", async () => {
    const { store } = fakeStore([
      seedUser({ role: "SUPER_ADMIN", gezyloginSub: "105" }),
    ]);
    const result = await resolveGezyLoginUser(
      { sub: "105", username: "pakgun", roles: ["guru"] },
      store
    );
    expect(result.ok && result.user.role).toBe("SUPER_ADMIN");
  });

  test("pengguna lama cocok email pusat ditautkan", async () => {
    const { store, users } = fakeStore([
      seedUser({ email: "guru@smpn1punggur.web.id", role: "EDITOR" }),
    ]);
    const result = await resolveGezyLoginUser(
      {
        sub: "106",
        name: "Bu Guru",
        username: "guru2",
        roles: ["admin"],
        email: "guru@smpn1punggur.web.id",
      },
      store
    );
    expect(result.ok && result.linked).toBe(true);
    expect(result.ok && result.user.id).toBe("lokal-seed");
    expect(users[0].gezyloginSub).toBe("106");
    expect(users[0].role).toBe("ADMIN");
  });

  test("email cocok tetapi sudah tertaut sub lain: ditolak, tidak merebut", async () => {
    const { store, users } = fakeStore([
      seedUser({ email: "guru@smpn1punggur.web.id", gezyloginSub: "999" }),
    ]);
    const result = await resolveGezyLoginUser(
      {
        sub: "107",
        username: "guru3",
        roles: ["guru"],
        email: "guru@smpn1punggur.web.id",
      },
      store
    );
    expect(result).toEqual({ ok: false, reason: "conflict" });
    expect(users[0].gezyloginSub).toBe("999");
  });

  test("akun lokal terhapus ditolak (cocok sub maupun email)", async () => {
    const deletedAt = new Date();
    const bySub = fakeStore([seedUser({ gezyloginSub: "108", deletedAt })]);
    expect(
      await resolveGezyLoginUser(
        { sub: "108", username: "guru4", roles: ["guru"] },
        bySub.store
      )
    ).toEqual({ ok: false, reason: "deleted" });

    const byEmail = fakeStore([
      seedUser({ email: "guru@smpn1punggur.web.id", deletedAt }),
    ]);
    expect(
      await resolveGezyLoginUser(
        {
          sub: "109",
          username: "guru5",
          roles: ["guru"],
          email: "guru@smpn1punggur.web.id",
        },
        byEmail.store
      )
    ).toEqual({ ok: false, reason: "deleted" });
    expect(byEmail.users).toHaveLength(1);
  });

  test("status pusat nonaktif + belum ada lokal: ditolak, akun JIT tidak dibuat (0.7.3)", async () => {
    const { store, users } = fakeStore();
    const result = await resolveGezyLoginUser(
      {
        sub: "401",
        name: "Guru Keluar",
        username: "19600101",
        roles: ["guru"],
        status: "nonaktif",
      },
      store
    );
    expect(result).toEqual({ ok: false, reason: "nonaktif" });
    expect(users).toHaveLength(0);
  });

  test("status pusat nonaktif + sudah tertaut: ditolak dan sesi dicabut (0.7.3)", async () => {
    const { store, users } = fakeStore([
      seedUser({ gezyloginSub: "402", sessionVersion: 3 }),
    ]);
    const result = await resolveGezyLoginUser(
      { sub: "402", username: "guru402", roles: ["guru"], status: "nonaktif" },
      store
    );
    expect(result).toEqual({ ok: false, reason: "nonaktif" });
    // sessionVersion naik -> token JWT lama ditolak callback jwt.
    expect(users[0].sessionVersion).toBe(4);
    expect(users).toHaveLength(1);
  });

  test("status pusat nonaktif + hanya cocok email: ditolak, tidak ditautkan/disentuh (0.7.3)", async () => {
    const { store, users } = fakeStore([
      seedUser({ email: "guru@smpn1punggur.web.id", sessionVersion: 2 }),
    ]);
    const result = await resolveGezyLoginUser(
      {
        sub: "403",
        username: "guru403",
        roles: ["guru"],
        status: "nonaktif",
        email: "guru@smpn1punggur.web.id",
      },
      store
    );
    expect(result).toEqual({ ok: false, reason: "nonaktif" });
    expect(users[0].gezyloginSub).toBeNull();
    expect(users[0].sessionVersion).toBe(2);
  });

  test("status pusat aktif: JIT jalan seperti biasa (0.7.3)", async () => {
    const { store } = fakeStore();
    const result = await resolveGezyLoginUser(
      { sub: "404", username: "guru404", roles: ["guru"], status: "aktif" },
      store
    );
    expect(result.ok && result.created).toBe(true);
  });

  test("email penanda JIT unik walau username tersanitasi bertabrakan", async () => {
    const { store } = fakeStore([
      seedUser({ email: "bu-guru@sso.gezyweb.invalid", gezyloginSub: "300" }),
    ]);
    const result = await resolveGezyLoginUser(
      { sub: "301", username: "Bu Guru!", roles: ["guru"] },
      store
    );
    expect(result.ok && result.user.email).toBe(
      "bu-guru-2@sso.gezyweb.invalid"
    );
  });

  test("email penanda diganti email pusat asli pada login berikutnya", async () => {
    const { store } = fakeStore();
    await resolveGezyLoginUser(
      { sub: "110", username: "guru6", roles: ["guru"] },
      store
    );
    const again = await resolveGezyLoginUser(
      {
        sub: "110",
        username: "guru6",
        roles: ["guru"],
        email: "guru6@smpn1punggur.web.id",
      },
      store
    );
    expect(again.ok && again.user.email).toBe("guru6@smpn1punggur.web.id");
  });
});

// ---------------------------------------------------------------------------
// Provider & penerusan callback
// ---------------------------------------------------------------------------

describe("gezyLoginProvider", () => {
  test("public: PKCE+state, tanpa secret, redirect_uri terdaftar", () => {
    const provider = gezyLoginProvider(gezyLoginConfig({}));
    expect(provider.id).toBe("gezylogin");
    expect(provider.checks).toEqual(["pkce", "state"]);
    expect(provider.clientSecret).toBeUndefined();
    expect(provider.client?.token_endpoint_auth_method).toBe("none");
    const authorization = provider.authorization as {
      url: string;
      params: Record<string, string>;
    };
    expect(authorization.url).toBe("https://sso.pakgun.web.id/oauth/authorize");
    expect(authorization.params.scope).toBe("openid");
    expect(authorization.params.redirect_uri).toBe(
      "https://site.smpn1punggur.web.id/auth/callback"
    );
  });

  test("confidential: secret dikirim client_secret_post", () => {
    const provider = gezyLoginProvider(
      gezyLoginConfig({ GEZYLOGIN_CLIENT_SECRET: "rahasia-uji" })
    );
    expect(provider.clientSecret).toBe("rahasia-uji");
    expect(provider.client?.token_endpoint_auth_method).toBe(
      "client_secret_post"
    );
  });
});

describe("gezyLoginFetch", () => {
  test("request token: redirect_uri ditulis ulang, client_id dipastikan", async () => {
    const seen: { url: string; body: URLSearchParams }[] = [];
    const fetchFn = gezyLoginFetch(gezyLoginConfig({}), (async (
      input: string,
      init: RequestInit
    ) => {
      seen.push({ url: input, body: new URLSearchParams(init.body as string) });
      return new Response("{}");
    }) as typeof fetch);

    await fetchFn("https://sso.pakgun.web.id/oauth/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: "kode",
        redirect_uri:
          "https://site.smpn1punggur.web.id/api/auth/callback/gezylogin",
        code_verifier: "verifier",
      }),
    });
    expect(seen[0].body.get("redirect_uri")).toBe(
      "https://site.smpn1punggur.web.id/auth/callback"
    );
    expect(seen[0].body.get("client_id")).toBe("gezyweb");
    expect(seen[0].body.has("client_secret")).toBe(false);
    expect(seen[0].body.get("code_verifier")).toBe("verifier");
  });

  test("request userinfo diteruskan apa adanya", async () => {
    const seen: string[] = [];
    const fetchFn = gezyLoginFetch(gezyLoginConfig({}), (async (
      input: string
    ) => {
      seen.push(input);
      return new Response("{}");
    }) as typeof fetch);
    await fetchFn("https://sso.pakgun.web.id/oauth/userinfo", {
      headers: { Authorization: "Bearer token" },
    });
    expect(seen).toEqual(["https://sso.pakgun.web.id/oauth/userinfo"]);
  });
});

describe("stripIdToken", () => {
  test("id_token dibuang, field lain utuh", async () => {
    const response = await stripIdToken(
      new Response(
        JSON.stringify({
          access_token: "akses",
          id_token: "header.payload.signature",
          token_type: "Bearer",
          expires_in: 900,
        }),
        { headers: { "content-type": "application/json" } }
      )
    );
    const json = await response.json();
    expect(json).toEqual({
      access_token: "akses",
      token_type: "Bearer",
      expires_in: 900,
    });
  });
});

describe("buildCallbackForwardRequest", () => {
  test("path diganti handler Auth.js, query + cookie diteruskan", () => {
    const forwarded = buildCallbackForwardRequest(
      new Request(
        "https://site.smpn1punggur.web.id/auth/callback?code=abc&state=xyz",
        { headers: { cookie: "authjs.pkce.code_verifier=rahasia" } }
      )
    );
    const url = new URL(forwarded.url);
    expect(url.pathname).toBe("/api/auth/callback/gezylogin");
    expect(url.searchParams.get("code")).toBe("abc");
    expect(url.searchParams.get("state")).toBe("xyz");
    expect(forwarded.headers.get("cookie")).toContain("pkce");
  });
});

// ---------------------------------------------------------------------------
// Alur Auth.js penuh dengan GezyLogin tiruan
// ---------------------------------------------------------------------------

const ORIGIN = "https://site.smpn1punggur.web.id";

function cookieJar(response: Response, jar = new Map<string, string>()) {
  for (const header of response.headers.getSetCookie()) {
    const [pair] = header.split(";");
    const eq = pair.indexOf("=");
    jar.set(pair.slice(0, eq), pair.slice(eq + 1));
  }
  return jar;
}

function cookieHeader(jar: Map<string, string>) {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

async function runSsoFlow(
  profile: Record<string, unknown>,
  behindProxy = false
) {
  const { store, users } = fakeStore();
  const tokenBodies: URLSearchParams[] = [];
  const mockFetch = (async (input: string, init?: RequestInit) => {
    const url = String(input);
    if (url === "https://sso.pakgun.web.id/oauth/token") {
      tokenBodies.push(new URLSearchParams(init?.body as string));
      return Response.json({
        access_token: "token-akses-uji",
        // id_token HS256 seperti GezyLogin asli; harus dibuang conform
        // sebelum oauth4webapi menolak alg-nya.
        id_token:
          "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMDEifQ.tanda-tangan-hs256",
        token_type: "Bearer",
        expires_in: 900,
        refresh_token: "token-refresh-uji",
      });
    }
    if (url === "https://sso.pakgun.web.id/oauth/userinfo") {
      const auth = new Headers(init?.headers).get("authorization");
      expect(auth).toBe("Bearer token-akses-uji");
      return Response.json(profile);
    }
    throw new Error(`fetch tak terduga: ${url}`);
  }) as typeof fetch;

  const config = {
    secret: "rahasia-sesi-uji-yang-cukup-panjang",
    basePath: "/api/auth",
    trustHost: true,
    // Sama seperti src/lib/auth.ts: cookie aman dari origin publik.
    useSecureCookies: useSecureCookies({
      AUTH_URL: ORIGIN,
      NEXT_PUBLIC_SITE_URL: ORIGIN,
    }),
    providers: [gezyLoginProvider(gezyLoginConfig({}), mockFetch)],
    callbacks: {
      ...gezyLoginCallbacks(store),
      async session({ session, token }: { session: never; token: never }) {
        const s = session as { user: { id: string; role: string } };
        const t = token as { sub: string; role: string };
        s.user.id = t.sub;
        s.user.role = t.role;
        return s;
      },
    },
    pages: { signIn: "/login", error: "/login" },
    session: { strategy: "jwt" as const },
  };

  // 1. CSRF + POST signin (yang dilakukan signIn() di /auth/sso/start).
  const csrfRes = await Auth(new Request(`${ORIGIN}/api/auth/csrf`), config);
  const jar = cookieJar(csrfRes);
  const { csrfToken } = await csrfRes.json();
  const signinRes = await Auth(
    new Request(`${ORIGIN}/api/auth/signin/gezylogin`, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        cookie: cookieHeader(jar),
      },
      body: new URLSearchParams({
        csrfToken,
        callbackUrl: "/admin/dashboard",
      }),
    }),
    config
  );
  cookieJar(signinRes, jar);
  const authorizeUrl = new URL(signinRes.headers.get("location")!);

  // 2. GezyLogin mengalihkan balik ke /auth/callback terdaftar;
  //    rute callback meneruskannya ke handler Auth.js.
  // Di belakang nginx callback tiba sebagai http://localhost:3002
  // (origin upstream), lengkap dengan header forwarded publik.
  const callbackRequest = behindProxy
    ? new Request(
        `http://localhost:3002/auth/callback?code=kode-uji&state=${authorizeUrl.searchParams.get("state")}`,
        {
          headers: {
            cookie: cookieHeader(jar),
            host: "localhost:3002",
            "x-forwarded-host": "site.smpn1punggur.web.id",
            "x-forwarded-proto": "https",
          },
        }
      )
    : new Request(
        `${ORIGIN}/auth/callback?code=kode-uji&state=${authorizeUrl.searchParams.get("state")}`,
        { headers: { cookie: cookieHeader(jar) } }
      );
  const forwarded = buildCallbackForwardRequest(callbackRequest, {
    AUTH_URL: ORIGIN,
    NEXT_PUBLIC_SITE_URL: ORIGIN,
    GEZYLOGIN_REDIRECT_URI: `${ORIGIN}/auth/callback`,
  });
  const callbackRes = await Auth(forwarded, config);
  cookieJar(callbackRes, jar);

  return { authorizeUrl, callbackRes, forwarded, jar, users, tokenBodies, config };
}

describe("alur SSO Auth.js penuh (GezyLogin tiruan)", () => {
  test("guru: authorize PKCE -> callback /auth/callback -> sesi EDITOR lokal", async () => {
    const { authorizeUrl, callbackRes, jar, users, tokenBodies, config } =
      await runSsoFlow({
        sub: "101",
        name: "Bu Guru",
        username: "19800101",
        roles: ["guru"],
        school: "SMPN 1 Punggur",
        aud: "gezyweb",
      });

    // URL authorize mengarah ke GezyLogin dengan redirect terdaftar.
    expect(authorizeUrl.origin + authorizeUrl.pathname).toBe(
      "https://sso.pakgun.web.id/oauth/authorize"
    );
    expect(authorizeUrl.searchParams.get("client_id")).toBe("gezyweb");
    expect(authorizeUrl.searchParams.get("redirect_uri")).toBe(
      "https://site.smpn1punggur.web.id/auth/callback"
    );
    expect(authorizeUrl.searchParams.get("scope")).toBe("openid");
    expect(authorizeUrl.searchParams.get("code_challenge_method")).toBe("S256");
    expect(authorizeUrl.searchParams.get("code_challenge")).toBeTruthy();
    expect(authorizeUrl.searchParams.get("state")).toBeTruthy();

    // Penukaran code memakai redirect_uri terdaftar yang sama.
    expect(tokenBodies).toHaveLength(1);
    expect(tokenBodies[0].get("redirect_uri")).toBe(
      "https://site.smpn1punggur.web.id/auth/callback"
    );
    expect(tokenBodies[0].get("client_id")).toBe("gezyweb");
    expect(tokenBodies[0].has("client_secret")).toBe(false);
    expect(tokenBodies[0].get("code_verifier")).toBeTruthy();

    // Callback berhasil: dialihkan ke dasbor, akun JIT dibuat.
    expect(callbackRes.status).toBe(302);
    expect(callbackRes.headers.get("location")).toContain("/admin/dashboard");
    expect(users).toHaveLength(1);
    expect(users[0].role).toBe("EDITOR");

    // Sesi menunjuk akun lokal, bukan sub pusat.
    const sessionRes = await Auth(
      new Request(`${ORIGIN}/api/auth/session`, {
        headers: { cookie: cookieHeader(jar) },
      }),
      config
    );
    const session = await sessionRes.json();
    expect(session.user.id).toBe(users[0].id);
    expect(session.user.role).toBe("EDITOR");
    expect(session.user.email).toBe("19800101@sso.gezyweb.invalid");
    expect(session.user.name).toBe("Bu Guru");
  });

  test("murid: ditolak AccessDenied, tanpa akun dan tanpa sesi", async () => {
    const { callbackRes, users } = await runSsoFlow({
      sub: "201",
      name: "Anak Murid",
      username: "0011223344",
      roles: ["murid"],
      aud: "gezyweb",
    });
    expect(callbackRes.status).toBe(302);
    expect(callbackRes.headers.get("location")).toContain(
      "/login?error=AccessDenied"
    );
    expect(users).toHaveLength(0);
  });

  test("di belakang nginx: callback localhost:3002 tetap menemukan cookie state __Secure-*", async () => {
    const { callbackRes, forwarded, jar, users } = await runSsoFlow(
      {
        sub: "102",
        name: "Pak Guru",
        username: "19850202",
        roles: ["guru"],
        aud: "gezyweb",
      },
      true
    );
    // Signin (https publik) memasang cookie aman; inilah yang dulu
    // tidak ditemukan callback http://localhost:3002 (InvalidCheck).
    expect([...jar.keys()]).toContain("__Secure-authjs.session-token");
    // Request terusan memakai origin publik, bukan upstream.
    expect(new URL(forwarded.url).origin).toBe(ORIGIN);
    expect(callbackRes.status).toBe(302);
    expect(callbackRes.headers.get("location")).toBe(
      `${ORIGIN}/admin/dashboard`
    );
    expect(callbackRes.headers.get("location")).not.toContain("localhost");
    expect(users).toHaveLength(1);
    expect(users[0].role).toBe("EDITOR");
  });

  test("di belakang nginx: galat murid mengalihkan ke login publik, bukan localhost", async () => {
    const { callbackRes, users } = await runSsoFlow(
      { sub: "202", username: "0011", roles: ["murid"], aud: "gezyweb" },
      true
    );
    expect(callbackRes.headers.get("location")).toBe(
      `${ORIGIN}/login?error=AccessDenied`
    );
    expect(users).toHaveLength(0);
  });
});

describe("origin publik & cookie aman", () => {
  test("AUTH_URL https menang; dev http tidak memaksa cookie aman", () => {
    expect(publicOrigin({ AUTH_URL: `${ORIGIN}/` })).toBe(ORIGIN);
    expect(useSecureCookies({ AUTH_URL: ORIGIN })).toBe(true);
    expect(
      useSecureCookies({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })
    ).toBe(false);
    expect(useSecureCookies({})).toBeUndefined();
    expect(
      publicOrigin({
        GEZYLOGIN_REDIRECT_URI: `${ORIGIN}/auth/callback`,
      })
    ).toBe(ORIGIN);
  });

  test("callback tanpa env origin memakai header forwarded, bukan localhost", () => {
    const forwarded = buildCallbackForwardRequest(
      new Request("http://localhost:3002/auth/callback?code=a&state=b", {
        headers: {
          "x-forwarded-host": "site.smpn1punggur.web.id",
          "x-forwarded-proto": "https",
        },
      }),
      {}
    );
    expect(forwarded.url).toBe(
      `${ORIGIN}/api/auth/callback/gezylogin?code=a&state=b`
    );
  });
});
