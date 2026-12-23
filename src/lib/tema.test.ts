import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  SKRIP_ANTI_FLASH,
  TEMA_STORAGE_KEY,
  temaAwal,
  temaBerikutnya,
  temaTersimpan,
} from "./tema";
import { version as appVersion } from "../../package.json";
import React from "react";
import { renderToString } from "react-dom/server";
import { ThemeToggle } from "../components/theme-toggle";

describe("tema gelap/terang", () => {
  test("pilihan tersimpan menang atas sistem", () => {
    expect(temaAwal("gelap", false)).toBe("gelap");
    expect(temaAwal("terang", true)).toBe("terang");
  });

  test("belum memilih mengikuti prefers-color-scheme", () => {
    expect(temaAwal(null, true)).toBe("gelap");
    expect(temaAwal(null, false)).toBe("terang");
    expect(temaAwal("rusak", true)).toBe("gelap");
  });

  test("nilai tersimpan hanya gelap/terang", () => {
    expect(temaTersimpan("gelap")).toBe("gelap");
    expect(temaTersimpan("dark")).toBeNull();
    expect(temaTersimpan(null)).toBeNull();
  });

  test("tombol membalik tema", () => {
    expect(temaBerikutnya("gelap")).toBe("terang");
    expect(temaBerikutnya("terang")).toBe("gelap");
  });

  test("skrip anti-flash memakai kunci dan logika yang sama", () => {
    expect(SKRIP_ANTI_FLASH).toContain(TEMA_STORAGE_KEY);
    expect(SKRIP_ANTI_FLASH).toContain("prefers-color-scheme: dark");
    expect(SKRIP_ANTI_FLASH).toContain('classList.add("dark")');
  });

  test("layout akar memasang skrip anti-flash", () => {
    const layout = readFileSync(
      join(import.meta.dir, "..", "app", "layout.tsx"),
      "utf8",
    );
    expect(layout).toContain("SKRIP_ANTI_FLASH");
    expect(layout).toContain("suppressHydrationWarning");
  });

  test("globals.css punya pemetaan permukaan gelap", () => {
    const css = readFileSync(
      join(import.meta.dir, "..", "app", "globals.css"),
      "utf8",
    );
    expect(css).toContain("html.dark .bg-white");
    expect(css).toContain("html.dark .text-gray-900");
    expect(css).toContain("color-scheme: dark");
  });

  test("tombol CTA di atas warna merek tetap terang di tema gelap (0.6.0)", () => {
    const css = readFileSync(
      join(import.meta.dir, "..", "app", "globals.css"),
      "utf8",
    );
    // Latar putih dipertahankan dan teks merek tidak ikut diterangkan.
    expect(css).toContain("html.dark .btn-di-merek");
    expect(css).toContain("html.dark .btn-di-merek.text-brand-accent");
    for (const berkas of [
      ["..", "app", "(public)", "page.tsx"],
      ["..", "app", "(public)", "[slug]", "page.tsx"],
      ["..", "app", "(public)", "[slug]", "[childSlug]", "page.tsx"],
    ]) {
      const isi = readFileSync(join(import.meta.dir, ...berkas), "utf8");
      expect(isi).toContain("btn-di-merek");
      expect(isi).not.toContain("bg-white px-8 py-4 text-base font-semibold text-brand-accent");
      expect(isi).not.toContain("bg-white px-4 py-2 text-sm font-medium text-brand-accent");
    }
  });

  test("teks gradien nama sekolah diterangkan di tema gelap (0.6.1)", () => {
    const css = readFileSync(
      join(import.meta.dir, "..", "app", "globals.css"),
      "utf8",
    );
    // Gradien hero memakai variabel yang diterangkan khusus .dark;
    // tema terang tetap warna merek asli.
    expect(css).toContain("--teks-gradien-awal: var(--color-accent)");
    expect(css).toContain("html.dark .gradient-text");
    expect(css).toContain(
      "--teks-gradien-awal: color-mix(in srgb, var(--color-accent) 38%, #ffffff)",
    );
    expect(css).toContain(
      "--teks-gradien-akhir: color-mix(in srgb, var(--color-secondary) 38%, #ffffff)",
    );
    // Saudara teks merek ikut terpetakan, tombol 0.5.1 tidak rusak.
    expect(css).toContain("html.dark .group:hover .group-hover\\:text-brand-accent");
    expect(css).toContain("html.dark .hover\\:text-brand-secondary:hover");
    expect(css).toContain("html.dark .btn-di-merek.text-brand-accent { color: var(--color-accent); }");
    // Garis bawah dekoratif hero memakai variabel gradien yang sama.
    const hero = readFileSync(
      join(import.meta.dir, "..", "components", "public", "home", "hero-section.tsx"),
      "utf8",
    );
    expect(hero).toContain('stopColor="var(--teks-gradien-awal)"');
    expect(hero).toContain('stopColor="var(--teks-gradien-akhir)"');
  });

  test("tombol tema ikon tunggal berbingkai, label menyebut keadaan (0.7.8)", () => {
    const html = renderToString(React.createElement(ThemeToggle));
    expect(html).toContain("h-11 w-11");
    expect(html).toContain("border-gray-300");
    expect(html).toContain("Tema tampilan:");
    expect(html).toContain("ketuk untuk mengganti");
  });

  test("versi 0.7.9 (footer panel membaca package.json)", () => {
    expect(appVersion).toBe("0.7.9");
  });
});
