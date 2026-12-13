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

  test("versi 0.6.0 (footer panel membaca package.json)", () => {
    expect(appVersion).toBe("0.6.0");
  });
});
