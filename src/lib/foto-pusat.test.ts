import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  inisialNama,
  keputusanFotoPusat,
  normalisasiPicture,
  tipeFotoDariBytes,
  urlFotoHeader,
} from "./foto-pusat";
import { salinFotoPusatSaatLogin, type GezyLoginUserStore } from "./gezylogin";

const BASE = "https://sso.pakgun.web.id";
const WEBP = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 1, 2, 3,
]);

describe("foto pengguna pusat (0.7.8)", () => {
  test("picture Directory absolut diterima; skema berbahaya ditolak", () => {
    expect(
      normalisasiPicture(`${BASE}/api/directory/users/7/photo?v=1766509200`, BASE).url
    ).toBe(`${BASE}/api/directory/users/7/photo?v=1766509200`);
    expect(normalisasiPicture(undefined, BASE)).toEqual({ adaKlaim: false, url: null });
    expect(normalisasiPicture(null, BASE)).toEqual({ adaKlaim: true, url: null });
    expect(normalisasiPicture("javascript:alert(1)", BASE).url).toBeNull();
    expect(normalisasiPicture("data:image/png;base64,AAAA", BASE).url).toBeNull();
  });

  test("keputusan ambil/hapus/tetap; foto lokal lama tidak ditimpa", () => {
    expect(
      keputusanFotoPusat({
        hasPhoto: true,
        photoUpdatedAt: "2026-12-23T00:00:00.000Z",
        punyaSalinan: false,
        tersimpanUpdatedAt: null,
      })
    ).toBe("ambil");
    expect(
      keputusanFotoPusat({
        hasPhoto: false,
        photoUpdatedAt: null,
        punyaSalinan: true,
        tersimpanUpdatedAt: null,
      })
    ).toBe("tetap");
    expect(
      keputusanFotoPusat({
        hasPhoto: false,
        photoUpdatedAt: "2026-12-24T00:00:00.000Z",
        punyaSalinan: true,
        tersimpanUpdatedAt: "2026-12-23T00:00:00.000Z",
      })
    ).toBe("hapus");
    expect(
      keputusanFotoPusat({
        hasPhoto: undefined,
        photoUpdatedAt: undefined,
        punyaSalinan: true,
        tersimpanUpdatedAt: "2026-12-23T00:00:00.000Z",
      })
    ).toBe("tetap");
  });

  test("inisial tanpa gelar; header hanya salinan lokal", () => {
    expect(inisialNama("Gunanto, S.Pd.")).toBe("G");
    expect(inisialNama("Dr. Hj. Siti Aminah, M.Pd.")).toBe("SA");
    expect(urlFotoHeader({ punyaSalinan: true, salinanUpdatedAt: "2026-12-23" })).toEqual({
      foto_url: "/api/admin/foto-saya?v=2026-12-23",
      foto_cadangan_url: null,
    });
    expect(tipeFotoDariBytes(WEBP)).toBe("image/webp");
    expect(tipeFotoDariBytes(new TextEncoder().encode("<html>galat</html>"))).toBeNull();
  });

  test("login SSO menyalin foto dari picture dengan token pengguna", async () => {
    const tersimpan: { id: string; data: Record<string, unknown> }[] = [];
    const store = {
      async update(id: string, data: Record<string, unknown>) {
        tersimpan.push({ id, data });
        return {} as never;
      },
    } as unknown as GezyLoginUserStore;
    let authHeader = "";
    const fetchFn = (async (_url: string, init: { headers: Record<string, string> }) => {
      authHeader = init.headers.Authorization;
      return new Response(WEBP as BodyInit, { status: 200 });
    }) as unknown as typeof fetch;
    const hasil = await salinFotoPusatSaatLogin(
      store,
      { id: "lokal-1", punyaFotoPusat: false, fotoPusatUpdatedAt: null },
      {
        sub: "7",
        picture: `${BASE}/api/directory/users/7/photo?v=1`,
        picture_updated_at: "2026-12-23T00:00:00.000Z",
      },
      "token-pengguna",
      BASE,
      fetchFn
    );
    expect(authHeader).toBe("Bearer token-pengguna");
    expect(hasil).toEqual({
      punyaFotoPusat: true,
      fotoPusatUpdatedAt: "2026-12-23T00:00:00.000Z",
    });
    expect(tersimpan[0].data.fotoPusatAda).toBe(true);
    expect(tersimpan[0].data.fotoPusatTipe).toBe("image/webp");
  });

  test("picture null sesudah pernah berfoto menghapus salinan; klaim absen tidak menyentuh", async () => {
    const tersimpan: { id: string; data: Record<string, unknown> }[] = [];
    const store = {
      async update(id: string, data: Record<string, unknown>) {
        tersimpan.push({ id, data });
        return {} as never;
      },
    } as unknown as GezyLoginUserStore;
    const lokal = {
      id: "lokal-1",
      punyaFotoPusat: true,
      fotoPusatUpdatedAt: "2026-12-23T00:00:00.000Z",
    };
    const hasil = await salinFotoPusatSaatLogin(
      store,
      lokal,
      { sub: "7", picture: null, picture_updated_at: "2026-12-24T00:00:00.000Z" },
      "token",
      BASE
    );
    expect(hasil.punyaFotoPusat).toBe(false);
    expect(tersimpan[0].data.fotoPusat).toBeNull();
    const tetap = await salinFotoPusatSaatLogin(store, lokal, { sub: "7" }, "token", BASE);
    expect(tetap).toEqual({
      punyaFotoPusat: true,
      fotoPusatUpdatedAt: "2026-12-23T00:00:00.000Z",
    });
    expect(tersimpan).toHaveLength(1);
  });

  test("sidebar: bulatan foto/inisial + menu akun; migrasi aditif", () => {
    const sidebar = readFileSync(
      new URL("../components/admin/sidebar.tsx", import.meta.url),
      "utf8"
    );
    expect(sidebar).toContain("MenuAkun");
    expect(sidebar).toContain("rounded-full");
    expect(sidebar).toContain("foto_url");
    const sql = readFileSync(
      new URL(
        "../../prisma/migrations/20261223204500_foto_pusat/migration.sql",
        import.meta.url
      ),
      "utf8"
    );
    expect(sql).toContain("ADD COLUMN `foto_pusat` MEDIUMBLOB NULL");
    expect(sql).toContain("ADD COLUMN `central_picture_url`");
  });
});
