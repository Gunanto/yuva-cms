import { beforeEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  ambilDaftarAplikasi,
  parseDaftarAplikasi,
  portalGezyLogin,
  resetCacheAplikasi,
} from "./aplikasi";
import { version as appVersion } from "../../package.json";
import React from "react";
import { renderToString } from "react-dom/server";
import { AppSwitcher } from "../components/admin/app-switcher";

const contoh = [
  {
    client_id: "gezyteach",
    name: "GezyTeach",
    icon: "📚",
    sort_order: 2,
    status: "active",
    href: "https://teach.pakgun.web.id/auth/sso/start",
    sso_ready: true,
  },
  {
    client_id: "gezyweb",
    name: "Gezy-Web",
    icon: "🌐",
    sort_order: 1,
    status: "active",
    href: "https://site.smpn1punggur.web.id/auth/sso/start",
    sso_ready: true,
  },
  {
    client_id: "gezycbt",
    name: "GezyCBT",
    icon: "https://cbt.pakgun.web.id/icon.png",
    sort_order: 3,
    status: "active",
    href: "https://cbt.pakgun.web.id/api/v1/auth/sso/start",
    sso_ready: true,
  },
];

describe("parseDaftarAplikasi", () => {
  test("bentuk pusat {sub, apps}: terurut sort_order, Gezy-Web diSini", () => {
    const apps = parseDaftarAplikasi({ sub: "101", apps: contoh }, "gezyweb");
    expect(apps.map((a) => a.nama)).toEqual([
      "Gezy-Web",
      "GezyTeach",
      "GezyCBT",
    ]);
    expect(apps[0].diSini).toBe(true);
    expect(apps[1].diSini).toBe(false);
    expect(apps[1].ikon).toBe("📚");
    expect(apps[2].ikon).toBe("https://cbt.pakgun.web.id/icon.png");
    expect(apps[1].href).toBe("https://teach.pakgun.web.id/auth/sso/start");
  });

  test("array langsung dan {data:[...]} diterima", () => {
    expect(parseDaftarAplikasi(contoh, "gezyweb")).toHaveLength(3);
    expect(parseDaftarAplikasi({ data: contoh }, "gezyweb")).toHaveLength(3);
    expect(parseDaftarAplikasi(null, "gezyweb")).toHaveLength(1);
    expect(parseDaftarAplikasi("rusak", "gezyweb")[0].diSini).toBe(true);
  });

  test("field alternatif nama/url/urutan/ikon diterima", () => {
    const apps = parseDaftarAplikasi(
      [
        {
          clientId: "x",
          nama: "Aplikasi X",
          url: "https://x.example/",
          urutan: 5,
          ikon: "⭐",
        },
      ],
      "gezyweb"
    );
    const x = apps.find((a) => a.nama === "Aplikasi X");
    expect(x?.href).toBe("https://x.example/");
    expect(x?.urutan).toBe(5);
    expect(x?.ikon).toBe("⭐");
  });

  test("Gezy-Web disisipkan bila pusat tidak mencantumkannya", () => {
    const apps = parseDaftarAplikasi([contoh[0]], "gezyweb");
    expect(apps).toHaveLength(2);
    const sendiri = apps.find((a) => a.diSini);
    expect(sendiri?.nama).toBe("Gezy-Web");
    expect(sendiri?.clientId).toBe("gezyweb");
  });

  test("baris rusak dibuang: tanpa nama, href javascript:, duplikat", () => {
    const apps = parseDaftarAplikasi(
      [
        { client_id: "a", name: "", href: "https://a.example/" },
        { client_id: "b", name: "Jahat", href: "javascript:alert(1)" },
        { client_id: "c", name: "Baik", href: "https://c.example/" },
        { client_id: "c", name: "Baik Lagi", href: "https://c.example/" },
        "bukan objek",
        null,
      ],
      "gezyweb"
    );
    expect(apps.map((a) => a.nama)).toEqual(["Baik", "Gezy-Web"]);
  });

  test("ikon nama panjang tidak dikenal -> null (huruf awal di panel)", () => {
    const apps = parseDaftarAplikasi(
      [
        {
          client_id: "x",
          name: "X",
          icon: "globe",
          href: "https://x.example/",
        },
      ],
      "gezyweb"
    );
    expect(apps.find((a) => a.nama === "X")?.ikon).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Pengambilan server-side
// ---------------------------------------------------------------------------

const ENV = {
  GEZYLOGIN_BASE_URL: "https://sso.pakgun.web.id",
  GEZYLOGIN_CLIENT_SECRET: "rahasia-uji",
};

function fetchTiruan(opts: {
  tokenStatus?: number;
  appsStatus?: number;
  appsBody?: unknown;
  catat?: { url: string; init?: RequestInit }[];
}) {
  return (async (input: string, init?: RequestInit) => {
    const url = String(input);
    opts.catat?.push({ url, init });
    if (url === "https://sso.pakgun.web.id/oauth/token") {
      return Response.json(
        { access_token: "token-directory", expires_in: 900 },
        { status: opts.tokenStatus ?? 200 }
      );
    }
    if (url.startsWith("https://sso.pakgun.web.id/api/directory/users/")) {
      return Response.json(opts.appsBody ?? { sub: "101", apps: contoh }, {
        status: opts.appsStatus ?? 200,
      });
    }
    throw new Error(`fetch tak terduga: ${url}`);
  }) as typeof fetch;
}

describe("ambilDaftarAplikasi", () => {
  beforeEach(() => resetCacheAplikasi());

  test("berhasil: token client_credentials directory:read lalu GET apps per sub", async () => {
    const catat: { url: string; init?: RequestInit }[] = [];
    const daftar = await ambilDaftarAplikasi("101", {
      env: ENV,
      fetchFn: fetchTiruan({ catat }),
    });
    expect(daftar.sumber).toBe("pusat");
    expect(daftar.portal).toBe("https://sso.pakgun.web.id/portal");
    expect(daftar.apps.map((a) => a.nama)).toEqual([
      "Gezy-Web",
      "GezyTeach",
      "GezyCBT",
    ]);

    expect(catat).toHaveLength(2);
    const tokenBody = JSON.parse(String(catat[0].init?.body));
    expect(tokenBody.grant_type).toBe("client_credentials");
    expect(tokenBody.client_id).toBe("gezyweb");
    expect(tokenBody.scope).toBe("directory:read");
    expect(catat[1].url).toBe(
      "https://sso.pakgun.web.id/api/directory/users/101/apps"
    );
    expect(new Headers(catat[1].init?.headers).get("authorization")).toBe(
      "Bearer token-directory"
    );
  });

  test("cache per pengguna: panggilan kedua tidak fetch lagi, sub lain fetch", async () => {
    const catat: { url: string; init?: RequestInit }[] = [];
    const fetchFn = fetchTiruan({ catat });
    const sekarang = 1_000_000;
    await ambilDaftarAplikasi("101", { env: ENV, fetchFn, sekarang });
    await ambilDaftarAplikasi("101", {
      env: ENV,
      fetchFn,
      sekarang: sekarang + 60_000,
    });
    expect(catat).toHaveLength(2);
    // Pengguna lain: token dipakai ulang, hanya GET apps baru.
    await ambilDaftarAplikasi("102", {
      env: ENV,
      fetchFn,
      sekarang: sekarang + 60_000,
    });
    expect(catat).toHaveLength(3);
    expect(catat[2].url).toContain("/users/102/apps");
    // Lewat 5 menit cache pengguna pertama kedaluwarsa.
    await ambilDaftarAplikasi("101", {
      env: ENV,
      fetchFn,
      sekarang: sekarang + 6 * 60_000,
    });
    expect(catat).toHaveLength(4);
  });

  test("tanpa sub (login email lama belum tertaut): cadangan portal, tanpa fetch", async () => {
    let dipanggil = 0;
    const fetchFn = (async () => {
      dipanggil++;
      throw new Error("tidak boleh fetch");
    }) as unknown as typeof fetch;
    for (const sub of [null, undefined, "", "  "]) {
      const daftar = await ambilDaftarAplikasi(sub, { env: ENV, fetchFn });
      expect(daftar).toEqual({
        apps: [],
        portal: "https://sso.pakgun.web.id/portal",
        sumber: "cadangan",
      });
    }
    expect(dipanggil).toBe(0);
  });

  test("secret kosong: cadangan portal, tanpa fetch", async () => {
    let dipanggil = 0;
    const fetchFn = (async () => {
      dipanggil++;
      throw new Error("tidak boleh fetch");
    }) as unknown as typeof fetch;
    const daftar = await ambilDaftarAplikasi("101", { env: {}, fetchFn });
    expect(daftar.sumber).toBe("cadangan");
    expect(daftar.apps).toEqual([]);
    expect(dipanggil).toBe(0);
  });

  test("pusat menolak/gagal: cadangan portal, tidak melempar, kegagalan di-cache 1 menit", async () => {
    const catat: { url: string; init?: RequestInit }[] = [];
    const sekarang = 2_000_000;
    const gagal = await ambilDaftarAplikasi("101", {
      env: ENV,
      fetchFn: fetchTiruan({ appsStatus: 500, catat }),
      sekarang,
    });
    expect(gagal.sumber).toBe("cadangan");
    expect(gagal.portal).toBe("https://sso.pakgun.web.id/portal");
    const jumlahFetch = catat.length;
    await ambilDaftarAplikasi("101", {
      env: ENV,
      fetchFn: fetchTiruan({ catat }),
      sekarang: sekarang + 30_000,
    });
    expect(catat).toHaveLength(jumlahFetch);
  });

  test("jaringan mati: cadangan portal", async () => {
    const fetchFn = (async () => {
      throw new Error("ECONNREFUSED");
    }) as unknown as typeof fetch;
    const daftar = await ambilDaftarAplikasi("101", { env: ENV, fetchFn });
    expect(daftar.sumber).toBe("cadangan");
    expect(daftar.apps).toEqual([]);
  });

  test("portal mengikuti GEZYLOGIN_BASE_URL", () => {
    expect(portalGezyLogin({})).toBe("https://sso.pakgun.web.id/portal");
    expect(
      portalGezyLogin({ GEZYLOGIN_BASE_URL: "https://login.example.id/" })
    ).toBe("https://login.example.id/portal");
  });
});

describe("versi", () => {
  test("versi 0.7.9 (footer panel membaca package.json)", () => {
    expect(appVersion).toBe("0.7.9");
  });
});

describe("tombol pengalih aplikasi", () => {
  test("tombol grid 44px berlabel Aplikasi, panel tertutup awal", () => {
    const html = renderToString(
      React.createElement(AppSwitcher, { namaSekolah: "SMP Negeri 1 Punggur" })
    );
    expect(html).toContain('aria-label="Aplikasi"');
    expect(html).toContain('title="Aplikasi"');
    expect(html).toContain("h-11 w-11");
    expect(html).toContain("border-gray-300");
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="app-switcher-panel-right"');
    expect(html).not.toContain("Portal GezyLogin");
  });
});

describe("shell panel pola keluarga Gezy (0.7.9)", () => {
  const sidebar = readFileSync(
    new URL("../components/admin/sidebar.tsx", import.meta.url),
    "utf8"
  );
  const layout = readFileSync(
    new URL("../app/admin/layout.tsx", import.meta.url),
    "utf8"
  );

  test("header fixed semua lebar: peluncur, tema, avatar berurutan", () => {
    expect(sidebar).toContain("fixed inset-x-0 top-0 z-50 flex h-16");
    const urut = ["<AppSwitcher", "<ThemeToggle", "<MenuAkun"].map((s) =>
      sidebar.indexOf(s)
    );
    expect(urut[0]).toBeGreaterThan(-1);
    expect(urut[0]).toBeLessThan(urut[1]);
    expect(urut[1]).toBeLessThan(urut[2]);
  });

  test("sidebar 212px di bawah header tanpa footer/peluncur; bar bawah HP", () => {
    expect(sidebar).toContain("w-[212px]");
    expect(sidebar).toContain("top-16");
    expect(sidebar).not.toContain("footerPanel");
    expect(sidebar).toContain("min-[769px]:hidden");
  });

  test("footer dua baris fixed laptop/iPad mengalir HP; konten maks 1240px terpusat", () => {
    expect(layout).toContain("min-[769px]:fixed");
    expect(layout).toContain("min-[769px]:left-[212px]");
    expect(layout).toContain("sekolah.footerPanel");
    expect(layout).toContain("Versi {appVersion}");
    expect(layout).toContain("mx-auto w-full max-w-[1240px]");
  });
});
