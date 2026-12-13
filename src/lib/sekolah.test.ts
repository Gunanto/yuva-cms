import { beforeEach, describe, expect, test } from "bun:test";
import React from "react";
import { renderToString } from "react-dom/server";
import { resetCacheAplikasi } from "./aplikasi";
import {
  ambilSekolahPusat,
  FOOTER_PANEL_BAWAAN,
  NAMA_SEKOLAH_BAWAAN,
  parseSekolahPusat,
  resetCacheSekolah,
  UMUR_CACHE_SEKOLAH_MS,
  type CacheSekolah,
  type StoreCacheSekolah,
} from "./sekolah";
import { Footer } from "../components/public/footer";

const ENV = {
  GEZYLOGIN_BASE_URL: "https://sso.pakgun.web.id",
  GEZYLOGIN_CLIENT_SECRET: "rahasia-uji",
};

function storeTiruan(awal: CacheSekolah | null = null) {
  let isi = awal;
  const store: StoreCacheSekolah = {
    async baca() {
      return isi;
    },
    async simpan(cache) {
      isi = cache;
    },
  };
  return { store, isi: () => isi };
}

function fetchTiruan(opts: {
  tokenStatus?: number;
  sekolahStatus?: number;
  sekolahBody?: unknown;
  catat?: { url: string; init?: RequestInit }[];
}) {
  return (async (input: string, init?: RequestInit) => {
    const url = String(input);
    opts.catat?.push({ url, init });
    if (url === "https://sso.pakgun.web.id/oauth/token") {
      return Response.json(
        { access_token: "token-uji", expires_in: 900 },
        { status: opts.tokenStatus ?? 200 }
      );
    }
    if (url === "https://sso.pakgun.web.id/api/directory/school") {
      return Response.json(
        opts.sekolahBody ?? {
          name: "SMPN 1 Punggur",
          footer_text: "© 2026 GezyTech App · Dikembangkan oleh PakGun",
        },
        { status: opts.sekolahStatus ?? 200 }
      );
    }
    throw new Error(`fetch tak terduga: ${url}`);
  }) as typeof fetch;
}

beforeEach(() => {
  resetCacheSekolah();
  resetCacheAplikasi();
});

describe("parseSekolahPusat", () => {
  test("kontrak pusat {name, footer_text}", () => {
    expect(
      parseSekolahPusat({ name: " SMPN 1 Punggur ", footer_text: " © X " })
    ).toEqual({ namaSekolah: "SMPN 1 Punggur", footerPanel: "© X" });
  });

  test("footer_text belum ada (pra-GezyLogin 1.37.0): nama tetap dipakai", () => {
    expect(parseSekolahPusat({ name: "SMPN 1 Punggur" })).toEqual({
      namaSekolah: "SMPN 1 Punggur",
      footerPanel: null,
    });
    expect(
      parseSekolahPusat({ name: "SMPN 1 Punggur", footer_text: "  " })
    ).toEqual({ namaSekolah: "SMPN 1 Punggur", footerPanel: null });
  });

  test("pembungkus {school}/{data} dan alias diterima", () => {
    expect(
      parseSekolahPusat({ school: { name: "A", footerText: "F" } })
    ).toEqual({ namaSekolah: "A", footerPanel: "F" });
    expect(parseSekolahPusat({ data: { nama: "B" } })).toEqual({
      namaSekolah: "B",
      footerPanel: null,
    });
  });

  test("tanpa nama valid -> null", () => {
    for (const data of [null, "rusak", {}, { name: "" }, { name: 42 }]) {
      expect(parseSekolahPusat(data)).toBeNull();
    }
  });
});

describe("ambilSekolahPusat", () => {
  test("berhasil: token directory:read lalu GET school, cache persisten tersimpan persis", async () => {
    const { store, isi } = storeTiruan();
    const catat: { url: string; init?: RequestInit }[] = [];
    const sekarang = 10_000_000;
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn: fetchTiruan({ catat }),
      store,
      sekarang,
    });
    expect(hasil).toEqual({
      namaSekolah: "SMPN 1 Punggur",
      footerPanel: "© 2026 GezyTech App · Dikembangkan oleh PakGun",
      sumber: "pusat",
    });
    expect(isi()).toEqual({
      namaSekolah: "SMPN 1 Punggur",
      footerPanel: "© 2026 GezyTech App · Dikembangkan oleh PakGun",
      disinkronkanPada: sekarang,
    });
    expect(catat).toHaveLength(2);
    const tokenBody = JSON.parse(String(catat[0].init?.body));
    expect(tokenBody.grant_type).toBe("client_credentials");
    expect(tokenBody.client_id).toBe("gezyweb");
    expect(tokenBody.scope).toBe("directory:read");
    expect(catat[1].url).toBe(
      "https://sso.pakgun.web.id/api/directory/school"
    );
    expect(new Headers(catat[1].init?.headers).get("authorization")).toBe(
      "Bearer token-uji"
    );
  });

  test("footer_text belum diterbitkan: footer panel bawaan, cache footer null", async () => {
    const { store, isi } = storeTiruan();
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn: fetchTiruan({ sekolahBody: { name: "SMPN 1 Punggur" } }),
      store,
      sekarang: 10_000_000,
    });
    expect(hasil.footerPanel).toBe(FOOTER_PANEL_BAWAAN);
    expect(hasil.footerPanel).toBe(
      "© 2026 GezyTech App · Dikembangkan oleh PakGun"
    );
    expect(isi()?.footerPanel).toBeNull();
  });

  test("cache segar (<1 jam): tanpa fetch", async () => {
    const sekarang = 10_000_000;
    const { store } = storeTiruan({
      namaSekolah: "Nama Cache",
      footerPanel: "Footer Cache",
      disinkronkanPada: sekarang - UMUR_CACHE_SEKOLAH_MS + 1,
    });
    let dipanggil = 0;
    const fetchFn = (async () => {
      dipanggil++;
      throw new Error("tidak boleh fetch");
    }) as unknown as typeof fetch;
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn,
      store,
      sekarang,
    });
    expect(hasil).toEqual({
      namaSekolah: "Nama Cache",
      footerPanel: "Footer Cache",
      sumber: "cache",
    });
    expect(dipanggil).toBe(0);
  });

  test("cache basi: tampil seketika (SWR), latar belakang memperbarui cache", async () => {
    const sekarang = 10_000_000;
    const { store, isi } = storeTiruan({
      namaSekolah: "Nama Lama",
      footerPanel: "Footer Lama",
      disinkronkanPada: sekarang - UMUR_CACHE_SEKOLAH_MS,
    });
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn: fetchTiruan({
        sekolahBody: { name: "Nama Baru", footer_text: "Footer Baru" },
      }),
      store,
      sekarang,
    });
    expect(hasil.namaSekolah).toBe("Nama Lama");
    expect(hasil.sumber).toBe("cache");
    await new Promise((r) => setTimeout(r, 10));
    expect(isi()?.namaSekolah).toBe("Nama Baru");
    expect(isi()?.footerPanel).toBe("Footer Baru");
    expect(isi()?.disinkronkanPada).toBe(sekarang);
  });

  test("pusat belum mengirim footer_text saat segarkan: footer cache lama dipertahankan", async () => {
    const sekarang = 10_000_000;
    const { store, isi } = storeTiruan({
      namaSekolah: "Nama Lama",
      footerPanel: "Footer Lama",
      disinkronkanPada: sekarang - UMUR_CACHE_SEKOLAH_MS,
    });
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn: fetchTiruan({ sekolahBody: { name: "Nama Baru" } }),
      store,
      sekarang,
      tungguSegarkan: true,
    });
    expect(hasil).toEqual({
      namaSekolah: "Nama Baru",
      footerPanel: "Footer Lama",
      sumber: "pusat",
    });
    expect(isi()?.footerPanel).toBe("Footer Lama");
  });

  test("pusat mati + cache basi: cache tampil, kegagalan di-throttle 5 menit", async () => {
    const sekarang = 10_000_000;
    const { store } = storeTiruan({
      namaSekolah: "Nama Cache",
      footerPanel: null,
      disinkronkanPada: sekarang - UMUR_CACHE_SEKOLAH_MS,
    });
    const catat: { url: string; init?: RequestInit }[] = [];
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn: fetchTiruan({ sekolahStatus: 500, catat }),
      store,
      sekarang,
      tungguSegarkan: true,
    });
    expect(hasil).toEqual({
      namaSekolah: "Nama Cache",
      footerPanel: FOOTER_PANEL_BAWAAN,
      sumber: "cache",
    });
    const jumlahFetch = catat.length;
    // Lewat memo 1 menit tetapi masih dalam jeda gagal 5 menit.
    const lagi = await ambilSekolahPusat({
      env: ENV,
      fetchFn: fetchTiruan({ catat }),
      store,
      sekarang: sekarang + 61_000,
      tungguSegarkan: true,
    });
    expect(lagi.namaSekolah).toBe("Nama Cache");
    expect(catat).toHaveLength(jumlahFetch);
  });

  test("belum pernah berhasil + pusat mati: bawaan persis, tidak melempar", async () => {
    const { store, isi } = storeTiruan();
    const fetchFn = (async () => {
      throw new Error("ECONNREFUSED");
    }) as unknown as typeof fetch;
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn,
      store,
      sekarang: 10_000_000,
    });
    expect(hasil).toEqual({
      namaSekolah: "SMPN 1 Punggur",
      footerPanel: "© 2026 GezyTech App · Dikembangkan oleh PakGun",
      sumber: "bawaan",
    });
    expect(NAMA_SEKOLAH_BAWAAN).toBe("SMPN 1 Punggur");
    expect(isi()).toBeNull();
  });

  test("secret kosong: tanpa fetch, cache/bawaan tampil", async () => {
    let dipanggil = 0;
    const fetchFn = (async () => {
      dipanggil++;
      throw new Error("tidak boleh fetch");
    }) as unknown as typeof fetch;
    const tanpaCache = await ambilSekolahPusat({
      env: {},
      fetchFn,
      store: storeTiruan().store,
      sekarang: 10_000_000,
    });
    expect(tanpaCache.sumber).toBe("bawaan");
    resetCacheSekolah();
    const denganCache = await ambilSekolahPusat({
      env: {},
      fetchFn,
      store: storeTiruan({
        namaSekolah: "Nama Cache",
        footerPanel: "Footer Cache",
        disinkronkanPada: 0,
      }).store,
      sekarang: 10_000_000,
    });
    expect(denganCache.namaSekolah).toBe("Nama Cache");
    expect(dipanggil).toBe(0);
  });

  test("respons pusat tidak valid: cache lama tidak ditimpa", async () => {
    const sekarang = 10_000_000;
    const awal: CacheSekolah = {
      namaSekolah: "Nama Cache",
      footerPanel: "Footer Cache",
      disinkronkanPada: sekarang - UMUR_CACHE_SEKOLAH_MS,
    };
    const { store, isi } = storeTiruan(awal);
    const hasil = await ambilSekolahPusat({
      env: ENV,
      fetchFn: fetchTiruan({ sekolahBody: { name: "" } }),
      store,
      sekarang,
      tungguSegarkan: true,
    });
    expect(hasil.namaSekolah).toBe("Nama Cache");
    expect(isi()).toEqual(awal);
  });
});

describe("footer publik", () => {
  test("nama pusat tampil, baris hak cipta sekolah dipertahankan, tanpa footer GezyTech", () => {
    const html = renderToString(
      React.createElement(Footer, {
        siteName: "SMPN 1 Punggur",
        siteDescription: "Deskripsi sekolah dari admin.",
        logo: null,
        contactEmail: null,
        contactPhone: null,
        contactPhone2: null,
        whatsapp: null,
        address: null,
        workingHours: null,
        facebook: null,
        instagram: null,
        twitter: null,
        youtube: null,
        linkedin: null,
        tiktok: null,
        hasBlogPosts: false,
      })
    );
    expect(html).toContain("SMPN 1 Punggur");
    expect(html).toContain("Seluruh hak cipta dilindungi.");
    expect(html).toContain("Deskripsi sekolah dari admin.");
    expect(html).not.toContain("GezyTech");
  });
});
