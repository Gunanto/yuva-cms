import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { version as appVersion } from "../../package.json";

// Kartu dasbor bergradasi warna-warni teks tengah + hitungan aktif
// (0.7.5, pola kartu dasbor GezyAsko 0.2.1).
const halaman = readFileSync(
  join(import.meta.dir, "..", "app", "admin", "dashboard", "page.tsx"),
  "utf8",
);
const css = readFileSync(
  join(import.meta.dir, "..", "app", "globals.css"),
  "utf8",
);

describe("kartu dasbor gradasi teks tengah", () => {
  test("enam kartu gradasi berbeda, teks putih di tengah", () => {
    for (let n = 1; n <= 6; n++) {
      expect(css).toContain(`.kartu-dasbor-${n} { background: linear-gradient(135deg,`);
      expect(halaman).toContain(`"kartu-dasbor-${n}"`);
    }
    expect(css).toContain("text-align: center;");
    expect(css).toContain("color: #ffffff;");
    expect(css).toContain("background: rgba(255, 255, 255, 0.22);");
    expect(css).toContain("html.dark .kartu-dasbor");
    expect(css).toContain("@media (max-width: 640px)");
  });

  test("kartu menaut ke halaman pengelolaannya, dua sebaris di HP", () => {
    for (const href of [
      "/admin/posts",
      "/admin/pages",
      "/admin/faqs",
      "/admin/contact",
      "/admin/settings/homepage/hero",
    ]) {
      expect(halaman).toContain(`href: "${href}"`);
    }
    expect(halaman).toContain("grid grid-cols-2");
    expect(halaman).toContain("lg:grid-cols-3");
  });

  test("label angka utama adalah yang aktif/terbit/baru", () => {
    for (const label of [
      "Artikel Terbit",
      "Draf Artikel",
      "Halaman Terbit",
      "FAQ Terbit",
      "Pesan Baru",
      "Foto Hero Aktif",
    ]) {
      expect(halaman).toContain(`name: "${label}"`);
    }
  });
});

describe("hitungan dasbor aktif", () => {
  test("artikel dan halaman terhapus lunak tidak ikut terhitung", () => {
    expect(halaman).toContain("db.post.count({ where: { deletedAt: null } })");
    expect(halaman).toContain(
      "db.post.count({ where: { published: true, deletedAt: null } })",
    );
    expect(halaman).toContain("db.page.count({ where: { deletedAt: null } })");
    expect(halaman).toContain(
      "db.page.count({ where: { published: true, deletedAt: null } })",
    );
    // Count polos lama tidak boleh kembali.
    expect(halaman).not.toContain("db.post.count()");
    expect(halaman).not.toContain("db.page.count()");
  });

  test("faq terbit, pesan baru/belum dibalas, foto hero aktif", () => {
    expect(halaman).toContain("db.fAQ.count({ where: { published: true } })");
    expect(halaman).toContain(
      'db.contactSubmission.count({ where: { status: "NEW" } })',
    );
    expect(halaman).toContain('status: { in: ["NEW", "READ"] }');
    expect(halaman).toContain("db.heroPhoto.count({ where: { active: true } })");
  });

  test("versi 0.7.7 (footer panel membaca package.json)", () => {
    expect(appVersion).toBe("0.7.7");
  });
});
