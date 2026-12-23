"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { TEMA_STORAGE_KEY, temaBerikutnya, type Tema } from "@/lib/tema";

/**
 * Tombol ikon tunggal tema gelap/terang (0.5.0; bentuk disamakan
 * antar klien Gezy 0.7.7 pola GezyCBT: 44px berbingkai, ikon
 * mengikuti keadaan kini ☀️ terang / 🌙 gelap, label menyebut
 * keadaan), dipakai di header publik, sidebar/bilah atas admin,
 * dan halaman login. Keadaan dibaca dari kelas .dark yang
 * dipasang skrip anti-flash (sumber eksternal), jadi semua tombol
 * di halaman selalu sepakat dan tidak ada mismatch hidrasi.
 * Penyimpanan localStorage + bawaan sistem tidak berubah.
 */

const pendengar = new Set<() => void>();

function berlangganan(fn: () => void) {
  pendengar.add(fn);
  return () => {
    pendengar.delete(fn);
  };
}

function temaDariDom(): Tema {
  return document.documentElement.classList.contains("dark")
    ? "gelap"
    : "terang";
}

export function ThemeToggle({ className }: { className?: string }) {
  const tema = useSyncExternalStore<Tema | null>(
    berlangganan,
    temaDariDom,
    () => null,
  );

  function ganti() {
    const berikut = temaBerikutnya(tema ?? "terang");
    document.documentElement.classList.toggle("dark", berikut === "gelap");
    try {
      localStorage.setItem(TEMA_STORAGE_KEY, berikut);
    } catch {
      // Penyimpanan tidak tersedia (mode privat): tema tetap
      // berlaku untuk halaman ini.
    }
    pendengar.forEach((fn) => fn());
  }

  const gelap = tema === "gelap";
  const label = `Tema tampilan: ${gelap ? "Gelap" : "Terang"} — ketuk untuk mengganti`;
  return (
    <button
      type="button"
      onClick={ganti}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-11 w-11 min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-gray-900 transition-colors hover:bg-gray-100 print:hidden",
        className,
      )}
    >
      {tema === null ? (
        <span className="h-5 w-5" aria-hidden="true" />
      ) : gelap ? (
        <Moon className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Sun className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
