import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { akunPusatLabel, bolehLepasTautan, langkahKonfirmasi } from "./lepas-tautan";
import {
  gezyLoginCallbacks,
  type GezyLoginUserStore,
  type LocalUserRecord,
} from "./gezylogin";

/**
 * Lepas tautan SSO (0.7.2), pola GezyDafnil 1.1.3: admin/superadmin
 * melihat pengguna tertaut pusat + akun pusatnya di panel Pengguna,
 * tombol Lepas tautan konfirmasi dua langkah (klik kedua bisa
 * ditekan), endpoint admin-only melepas tautan + mencabut sesi.
 */

const target = (partial: Partial<LocalUserRecord>): LocalUserRecord => ({
  id: "lokal-1",
  email: "guru@sso.gezyweb.invalid",
  name: "Bu Guru",
  role: "EDITOR",
  gezyloginSub: "105",
  sessionVersion: 0,
  deletedAt: null,
  ...partial,
});

describe("keputusan boleh lepas tautan", () => {
  test("admin dan superadmin boleh melepas tautan editor/admin", () => {
    expect(
      bolehLepasTautan({ id: "a", role: "ADMIN" }, target({}))
    ).toEqual({ boleh: true });
    expect(
      bolehLepasTautan({ id: "a", role: "SUPER_ADMIN" }, target({ role: "ADMIN" }))
    ).toEqual({ boleh: true });
  });

  test("editor ditolak 403", () => {
    const k = bolehLepasTautan({ id: "a", role: "EDITOR" }, target({}));
    expect(k.boleh).toBe(false);
    if (!k.boleh) expect(k.status).toBe(403);
  });

  test("tautan super admin hanya dilepas super admin lain", () => {
    const olehAdmin = bolehLepasTautan(
      { id: "a", role: "ADMIN" },
      target({ role: "SUPER_ADMIN" })
    );
    expect(olehAdmin.boleh).toBe(false);
    if (!olehAdmin.boleh) expect(olehAdmin.status).toBe(403);
    expect(
      bolehLepasTautan({ id: "a", role: "SUPER_ADMIN" }, target({ role: "SUPER_ADMIN" }))
    ).toEqual({ boleh: true });
  });

  test("tidak bisa melepas tautan sendiri", () => {
    const k = bolehLepasTautan(
      { id: "lokal-1", role: "SUPER_ADMIN" },
      target({ role: "SUPER_ADMIN" })
    );
    expect(k.boleh).toBe(false);
    if (!k.boleh) {
      expect(k.status).toBe(400);
      expect(k.pesan).toContain("Minta admin lain");
    }
  });

  test("akun tak tertaut ditolak 409", () => {
    const k = bolehLepasTautan(
      { id: "a", role: "ADMIN" },
      target({ gezyloginSub: null })
    );
    expect(k.boleh).toBe(false);
    if (!k.boleh) {
      expect(k.status).toBe(409);
      expect(k.pesan).toContain("tidak tertaut ke GezyLogin");
    }
  });
});

describe("label akun pusat", () => {
  test("akun JIT: username pusat dari email penanda", () => {
    expect(akunPusatLabel("197510102006041007@sso.gezyweb.invalid", "105")).toBe(
      "197510102006041007"
    );
  });

  test("akun lokal beremail asli: sub pusat ditampilkan", () => {
    expect(akunPusatLabel("guru@smpn1punggur.web.id", "105")).toBe("sub 105");
  });

  test("tidak tertaut: null", () => {
    expect(akunPusatLabel("guru@smpn1punggur.web.id", null)).toBeNull();
  });
});

describe("konfirmasi dua langkah", () => {
  test("klik pertama mempersenjatai, klik kedua melepas", () => {
    expect(langkahKonfirmasi(false)).toBe("persenjatai");
    expect(langkahKonfirmasi(true)).toBe("lepas");
  });

  test("tombol tidak dinonaktifkan saat dipersenjatai, klik kedua bisa ditekan", () => {
    const tombol = readFileSync(
      join(import.meta.dir, "..", "components", "admin", "lepas-tautan-button.tsx"),
      "utf8"
    );
    expect(tombol).toContain("Lepas tautan");
    expect(tombol).toContain("Klik lagi");
    // disabled hanya saat mengirim, bukan saat siap (klik kedua).
    expect(tombol).toContain("disabled={mengirim}");
    expect(tombol).not.toContain("disabled={siap");
    expect(tombol).toContain("/lepas-tautan");
  });
});

describe("pencabutan sesi lewat versi sesi", () => {
  function storeDari(user: LocalUserRecord | null): GezyLoginUserStore {
    return {
      async findBySub() {
        return user;
      },
      async findByEmail() {
        return user;
      },
      async findById() {
        return user;
      },
      async create() {
        throw new Error("tidak dipakai");
      },
      async update() {
        throw new Error("tidak dipakai");
      },
    };
  }

  test("login kata sandi lokal mencap versi sesi akun", async () => {
    const { jwt } = gezyLoginCallbacks(storeDari(target({ sessionVersion: 3 })));
    const token = await jwt({
      token: { sub: "lokal-1" },
      user: { id: "lokal-1", role: "EDITOR", sessionVersion: 3 },
    } as never);
    expect(token?.sv).toBe(3);
  });

  test("login SSO mencap versi sesi akun lokal hasil JIT/penautan", async () => {
    const { jwt } = gezyLoginCallbacks(storeDari(target({ sessionVersion: 2 })));
    const token = await jwt({
      token: {},
      account: { provider: "gezylogin" },
      profile: { sub: "105" },
      user: { id: "105", role: "EDITOR" },
    } as never);
    expect(token?.sub).toBe("lokal-1");
    expect(token?.sv).toBe(2);
  });

  test("sesi berjalan sah selama versi cocok, peran mengikuti akun terkini", async () => {
    const { jwt } = gezyLoginCallbacks(
      storeDari(target({ sessionVersion: 1, role: "ADMIN" }))
    );
    const token = await jwt({
      token: { sub: "lokal-1", sv: 1, role: "EDITOR" },
    } as never);
    expect(token?.role).toBe("ADMIN");
  });

  test("tautan dilepas (versi naik): token lama dibatalkan", async () => {
    const { jwt } = gezyLoginCallbacks(
      storeDari(target({ sessionVersion: 1, gezyloginSub: null }))
    );
    const token = await jwt({
      token: { sub: "lokal-1", sv: 0, role: "EDITOR" },
    } as never);
    expect(token).toBeNull();
  });

  test("token lama tanpa cap dianggap 0: tetap sah sebelum pelepasan pertama", async () => {
    const { jwt } = gezyLoginCallbacks(storeDari(target({ sessionVersion: 0 })));
    const token = await jwt({
      token: { sub: "lokal-1", role: "EDITOR" },
    } as never);
    expect(token).not.toBeNull();
  });

  test("akun terhapus: sesi dibatalkan", async () => {
    const { jwt } = gezyLoginCallbacks(
      storeDari(target({ deletedAt: new Date() }))
    );
    const token = await jwt({
      token: { sub: "lokal-1", sv: 0, role: "EDITOR" },
    } as never);
    expect(token).toBeNull();
  });

  test("database gangguan: sesi tidak dikeluarkan permanen", async () => {
    const store = storeDari(target({}));
    store.findById = async () => {
      throw new Error("db mati");
    };
    const { jwt } = gezyLoginCallbacks(store);
    const token = await jwt({
      token: { sub: "lokal-1", sv: 0, role: "EDITOR" },
    } as never);
    expect(token?.sub).toBe("lokal-1");
  });
});

describe("endpoint + panel pengguna", () => {
  const route = readFileSync(
    join(
      import.meta.dir,
      "..",
      "app",
      "api",
      "users",
      "[id]",
      "lepas-tautan",
      "route.ts"
    ),
    "utf8"
  );
  const panel = readFileSync(
    join(import.meta.dir, "..", "app", "admin", "users", "page.tsx"),
    "utf8"
  );

  test("endpoint melepas tautan atomik + naikkan versi sesi + catat log", () => {
    expect(route).toContain("bolehLepasTautan");
    expect(route).toContain("gezyloginSub: null");
    expect(route).toContain("sessionVersion: { increment: 1 }");
    // Syarat sub lama pada updateMany menjaga pelepasan atomik.
    expect(route).toContain("where: { id: target.id, gezyloginSub: subLama }");
    expect(route).toContain("[lepas-tautan-sso]");
    expect(route).toContain("404");
  });

  test("panel menampilkan tautan + akun pusat, tombol hanya untuk tertaut bukan diri sendiri", () => {
    expect(panel).toContain("gezyloginSub: true");
    expect(panel).toContain("Tertaut GezyLogin");
    expect(panel).toContain("akunPusatLabel(user.email, user.gezyloginSub)");
    expect(panel).toContain("user.gezyloginSub &&");
    expect(panel).toContain("LepasTautanButton");
    // Super admin hanya tampil untuk super admin.
    expect(panel).toContain('role: { not: "SUPER_ADMIN" as const }');
  });

  test("migrasi aditif kolom session_version", () => {
    const sql = readFileSync(
      join(
        import.meta.dir,
        "..",
        "..",
        "prisma",
        "migrations",
        "20261221213000_lepas_tautan_sso",
        "migration.sql"
      ),
      "utf8"
    );
    expect(sql).toContain("ADD COLUMN `session_version` INTEGER NOT NULL DEFAULT 0");
    const skema = readFileSync(
      join(import.meta.dir, "..", "..", "prisma", "schema.prisma"),
      "utf8"
    );
    expect(skema).toContain('sessionVersion Int @default(0) @map("session_version")');
  });
});
