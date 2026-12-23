"use client";

import { useEffect, useRef, useState } from "react";
import { Home, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pengalih aplikasi Gezy di header panel admin — bentuk disamakan
 * ke model GezyCBT (0.7.7): tombol grid berbingkai 44px membuka
 * panel kisi 3 kolom 320px; nama sekolah pusat di atas panel; tiap
 * aplikasi ubin ikon + label di bawahnya; Gezy-Web berlatar
 * menonjol + teks "Di sini" dan tidak diklik; tautan Portal
 * GezyLogin berikon rumah selalu di bawah, juga bila daftar gagal
 * diambil. Daftar diambil malas dari /api/apps saat panel pertama
 * dibuka (server yang berbicara ke GezyLogin; secret/token tidak
 * sampai peramban). Nama sekolah diteruskan dari sidebar (sudah
 * diambil server dari pusat), backend tidak berubah.
 */

interface AplikasiItem {
  client_id: string;
  name: string;
  icon: string | null;
  href: string | null;
  di_sini: boolean;
}

type Keadaan =
  | { status: "belum" }
  | { status: "memuat" }
  | { status: "siap"; apps: AplikasiItem[]; portal: string }
  | { status: "gagal"; portal: string };

const PORTAL_CADANGAN = "https://sso.pakgun.web.id/portal";

function IkonAplikasi({ app }: { app: AplikasiItem }) {
  const ikon = app.icon?.trim() ?? "";
  const isUrl = /^https?:\/\//i.test(ikon);
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 flex-none items-center justify-center overflow-hidden rounded-[10px] bg-white text-[1.35rem] font-bold leading-none text-gray-900 dark:bg-[#1e293b]"
    >
      {isUrl ? (
        // Ikon dari pusat (domain aplikasi Gezy lain); <img> biasa
        // supaya tidak perlu mendaftarkan domain ke next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ikon}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-7 w-7 object-contain"
        />
      ) : ikon && [...ikon].length <= 4 ? (
        ikon
      ) : (
        app.name.trim().charAt(0).toUpperCase() || "?"
      )}
    </span>
  );
}

export function AppSwitcher({
  panelAlign = "right",
  namaSekolah,
}: {
  /** "left" untuk header sidebar desktop: panel membuka ke kanan
   * menimpa isi, karena sidebar lebih sempit dari panel. */
  panelAlign?: "left" | "right";
  /** Nama sekolah pusat untuk kepala panel (model GezyCBT). */
  namaSekolah?: string;
}) {
  const [open, setOpen] = useState(false);
  const [keadaan, setKeadaan] = useState<Keadaan>({ status: "belum" });
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = `app-switcher-panel-${panelAlign}`;

  // Tutup saat klik di luar panel atau tekan Escape (fokus kembali
  // ke tombol, pola GezyCBT).
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const muat = async () => {
    setKeadaan({ status: "memuat" });
    try {
      const res = await fetch("/api/apps", {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as {
        apps?: AplikasiItem[];
        portal?: string;
      };
      setKeadaan({
        status: "siap",
        apps: Array.isArray(data.apps) ? data.apps : [],
        portal: data.portal || PORTAL_CADANGAN,
      });
    } catch {
      // Panel tetap berguna: hanya tautan Portal di bawah.
      setKeadaan({ status: "gagal", portal: PORTAL_CADANGAN });
    }
  };

  const toggle = () => {
    const berikutnya = !open;
    setOpen(berikutnya);
    if (berikutnya && keadaan.status === "belum") {
      void muat();
    }
  };

  const portal =
    keadaan.status === "siap" || keadaan.status === "gagal"
      ? keadaan.portal
      : PORTAL_CADANGAN;

  return (
    <div ref={rootRef} className="relative flex print:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label="Aplikasi"
        title="Aplikasi"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        className="flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-300 text-gray-900 transition-colors hover:bg-gray-100"
      >
        <LayoutGrid className="h-6 w-6" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          role="menu"
          aria-label="Aplikasi Gezy"
          className={cn(
            "absolute top-[calc(100%+8px)] z-50 w-[320px] max-w-[calc(100vw-24px)] rounded-[14px] border border-gray-200 bg-white p-3 text-gray-900 shadow-xl",
            panelAlign === "left" ? "left-0" : "right-0"
          )}
        >
          {namaSekolah?.trim() && (
            <p className="mx-1 mb-2.5 mt-1 truncate text-sm font-bold">
              {namaSekolah.trim()}
            </p>
          )}

          {keadaan.status === "memuat" || keadaan.status === "belum" ? (
            <p className="mx-1 my-2 text-sm text-gray-500">
              Memuat aplikasi…
            </p>
          ) : keadaan.status === "siap" && keadaan.apps.length > 0 ? (
            <div className="grid grid-cols-3 gap-1.5">
              {keadaan.apps.map((app) => {
                const isi = (
                  <>
                    <IkonAplikasi app={app} />
                    <span className="max-w-full truncate text-[0.8rem] font-semibold leading-[1.25]">
                      {app.name}
                    </span>
                    {app.di_sini && (
                      <span className="text-[0.72rem] font-bold text-blue-600">
                        Di sini
                      </span>
                    )}
                  </>
                );
                const kelas = cn(
                  "flex min-h-[76px] flex-col items-center gap-1.5 rounded-[10px] px-1.5 pb-2.5 pt-3 text-center text-gray-900",
                  app.di_sini && "bg-blue-50 dark:bg-[#172554]"
                );
                return app.di_sini || !app.href ? (
                  <span
                    key={app.client_id || app.name}
                    className={kelas}
                    aria-current={app.di_sini ? "page" : undefined}
                    title={app.di_sini ? "Sedang dibuka" : undefined}
                  >
                    {isi}
                  </span>
                ) : (
                  <a
                    key={app.client_id || app.name}
                    href={app.href}
                    className={cn(
                      kelas,
                      "no-underline hover:bg-blue-50 dark:hover:bg-[#172554]"
                    )}
                  >
                    {isi}
                  </a>
                );
              })}
            </div>
          ) : null}

          <a
            href={portal}
            className="mt-2.5 flex min-h-11 items-center justify-center gap-2 rounded-b-[10px] border-t border-gray-200 px-3 py-2.5 font-bold text-blue-600 no-underline hover:bg-blue-50 dark:hover:bg-[#172554]"
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Portal GezyLogin</span>
          </a>
        </div>
      )}
    </div>
  );
}
