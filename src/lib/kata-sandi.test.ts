import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { PasswordInput } from "../components/ui/password-input";

/**
 * Tombol mata kata sandi (0.7.1): komponen bersama PasswordInput dipakai
 * login dan panel pengguna; tidak ada field password telanjang tersisa.
 */
describe("tombol mata kata sandi", () => {
  test("render awal: type password, tombol mata 44px berlabel tampilkan", () => {
    const html = renderToString(
      React.createElement(PasswordInput, {
        id: "password",
        name: "password",
        autoComplete: "current-password",
        required: true,
      })
    );
    expect(html).toContain('type="password"');
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-label="Tampilkan kata sandi"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('aria-controls="password"');
    expect(html).toContain("h-11 w-11");
    // Ikon mata SVG lucide, bukan teks/emoji.
    expect(html).toContain("<svg");
  });

  test("komponen menoggle type, menjaga nilai dan fokus", () => {
    const source = readFileSync(
      join(import.meta.dir, "..", "components", "ui", "password-input.tsx"),
      "utf8"
    );
    expect(source).toContain('showPassword ? "text" : "password"');
    expect(source).toContain("Sembunyikan kata sandi");
    expect(source).toContain("EyeOff");
    expect(source).toContain("event.preventDefault()");
    expect(source).toContain("input.focus()");
    expect(source).toContain("setSelectionRange");
    // Warna diterangkan otomatis di mode gelap lewat globals.css.
    expect(source).toContain("text-gray-400");
    expect(source).toContain("hover:text-gray-600");
  });

  test("kedua field memakai PasswordInput, tidak ada yang telanjang", () => {
    const login = readFileSync(
      join(import.meta.dir, "..", "app", "(auth)", "login", "page.tsx"),
      "utf8"
    );
    const userForm = readFileSync(
      join(import.meta.dir, "..", "components", "admin", "user-form.tsx"),
      "utf8"
    );
    expect(login.match(/<PasswordInput/g)?.length).toBe(1);
    expect(userForm.match(/<PasswordInput/g)?.length).toBe(1);
    expect(userForm).not.toContain("showPassword");

    // Audit: type="password" hanya boleh ada di komponen bersama.
    const roots = [
      join(import.meta.dir, "..", "app"),
      join(import.meta.dir, "..", "components"),
    ];
    for (const root of roots) {
      for (const entry of readdirSync(root, { recursive: true })) {
        const file = String(entry);
        if (!file.endsWith(".tsx")) continue;
        if (file.endsWith(join("ui", "password-input.tsx"))) continue;
        const source = readFileSync(join(root, file), "utf8");
        expect(source).not.toContain('type="password"');
        expect(source).not.toContain('"text" : "password"');
      }
    }
  });
});
