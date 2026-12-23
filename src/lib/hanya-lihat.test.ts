import { describe, expect, test } from "bun:test";
import {
  guardMutasiHanyaLihat,
  isHanyaLihat,
  keputusanMutasiHanyaLihat,
} from "./hanya-lihat";
import {
  mapGezyLoginRoles,
  resolveGezyLoginUser,
  resolveLocalRole,
  type GezyLoginUserStore,
  type LocalUserRecord,
} from "./gezylogin";

describe("pemetaan pengawas/kepsek murni -> VIEWER (0.7.6)", () => {
  test("pengawas murni dan kepsek murni jadi VIEWER", () => {
    expect(mapGezyLoginRoles(["pengawas"])).toBe("VIEWER");
    expect(mapGezyLoginRoles(["kepala_sekolah"])).toBe("VIEWER");
    expect(mapGezyLoginRoles(["pengawas", "kepala_sekolah"])).toBe("VIEWER");
  });

  test("merangkap guru/admin tetap penuh, bukan VIEWER", () => {
    expect(mapGezyLoginRoles(["guru", "pengawas"])).toBe("EDITOR");
    expect(mapGezyLoginRoles(["kepala_sekolah", "guru"])).toBe("EDITOR");
    expect(mapGezyLoginRoles(["admin", "pengawas"])).toBe("ADMIN");
    expect(mapGezyLoginRoles(["superadmin", "kepala_sekolah"])).toBe(
      "SUPER_ADMIN"
    );
  });

  test("murid/ortu tetap ditolak", () => {
    expect(mapGezyLoginRoles(["murid"])).toBeNull();
    expect(mapGezyLoginRoles(["ortu", "pengawas"])).toBe("VIEWER");
    expect(mapGezyLoginRoles([])).toBeNull();
    expect(mapGezyLoginRoles(undefined)).toBeNull();
  });
});

describe("penyelarasan peran tiap login SSO", () => {
  test("EDITOR turun jadi VIEWER bila peran pusat tinggal pengawas murni", () => {
    expect(resolveLocalRole("EDITOR", "VIEWER")).toBe("VIEWER");
  });

  test("VIEWER naik jadi EDITOR bila kini berperan guru", () => {
    expect(resolveLocalRole("VIEWER", "EDITOR")).toBe("EDITOR");
    expect(resolveLocalRole("VIEWER", "VIEWER")).toBe("VIEWER");
  });

  test("admin lokal tidak diturunkan jadi VIEWER oleh login SSO", () => {
    expect(resolveLocalRole("ADMIN", "VIEWER")).toBe("ADMIN");
    expect(resolveLocalRole("SUPER_ADMIN", "VIEWER")).toBe("SUPER_ADMIN");
    expect(resolveLocalRole("SUPER_ADMIN", "EDITOR")).toBe("SUPER_ADMIN");
  });
});

describe("guard mutasi hanya lihat", () => {
  test("VIEWER ditolak 403 bahasa manusia", () => {
    const keputusan = keputusanMutasiHanyaLihat("VIEWER");
    expect(keputusan?.status).toBe(403);
    expect(keputusan?.error).toContain("hanya dapat melihat");
    expect(isHanyaLihat("VIEWER")).toBe(true);
  });

  test("peran penulis dan sesi kosong tidak digerbangi di sini", () => {
    for (const role of ["EDITOR", "ADMIN", "SUPER_ADMIN", undefined, null]) {
      expect(keputusanMutasiHanyaLihat(role)).toBeNull();
      expect(isHanyaLihat(role)).toBe(false);
    }
    expect(guardMutasiHanyaLihat(null)).toBeNull();
    expect(guardMutasiHanyaLihat({ user: { role: "EDITOR" } })).toBeNull();
  });

  test("guard mengembalikan respons 403 untuk sesi VIEWER", async () => {
    const respons = guardMutasiHanyaLihat({ user: { role: "VIEWER" } });
    expect(respons?.status).toBe(403);
    const body = await respons!.json();
    expect(body.error).toContain("mode hanya lihat");
  });
});

describe("JIT pengawas murni (resolveGezyLoginUser)", () => {
  test("login pertama pengawas murni membuat akun VIEWER, login guru berikutnya menaikkan", async () => {
    const users: LocalUserRecord[] = [];
    const store: GezyLoginUserStore = {
      findBySub: async (sub: string) =>
        users.find((u) => u.gezyloginSub === sub) ?? null,
      findByEmail: async (email: string) =>
        users.find((u) => u.email === email) ?? null,
      findById: async (id: string) => users.find((u) => u.id === id) ?? null,
      create: async (data) => {
        const user = {
          id: `lokal-${users.length + 1}`,
          sessionVersion: 0,
          deletedAt: null,
          ...data,
        };
        users.push(user);
        return user;
      },
      update: async (id, data) => {
        const user = users.find((u) => u.id === id)!;
        Object.assign(user, data);
        return user;
      },
    };
    const pertama = await resolveGezyLoginUser(
      { sub: "sub-pengawas", name: "Pak Pengawas", username: "pengawas1", roles: ["pengawas"] },
      store
    );
    expect(pertama.ok && pertama.user.role).toBe("VIEWER");
    const kedua = await resolveGezyLoginUser(
      { sub: "sub-pengawas", name: "Pak Pengawas", username: "pengawas1", roles: ["pengawas", "guru"] },
      store
    );
    expect(kedua.ok && kedua.user.role).toBe("EDITOR");
    const ketiga = await resolveGezyLoginUser(
      { sub: "sub-pengawas", name: "Pak Pengawas", username: "pengawas1", roles: ["kepala_sekolah"] },
      store
    );
    expect(ketiga.ok && ketiga.user.role).toBe("VIEWER");
  });
});
