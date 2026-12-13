"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { TEMA_STORAGE_KEY, temaBerikutnya, type Tema } from "@/lib/tema";

/**
 * Tombol bulan/matahari tema gelap/terang (0.5.0), dipakai di
 * header publik, sidebar/bilah atas admin, dan halaman login.
 * Keadaan dibaca dari kelas .dark yang dipasang skrip anti-flash
 * (sumber eksternal), jadi semua tombol di halaman selalu sepakat
 * dan tidak ada mismatch hidrasi.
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
  return (
    <button
      type="button"
      onClick={ganti}
      aria-label={gelap ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
      title={gelap ? "Tema terang" : "Tema gelap"}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900",
        className,
      )}
    >
      {tema === null ? (
        <span className="h-5 w-5" aria-hidden="true" />
      ) : gelap ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
