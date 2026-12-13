"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pengalih aplikasi Gezy di header panel admin (0.3.0): tombol grid
 * 44px membuka panel kisi 3 kolom ikon+nama. Daftar diambil malas
 * dari /api/apps saat panel pertama dibuka (server yang berbicara
 * ke GezyLogin; secret/token tidak sampai peramban). Gezy-Web
 * ditandai "Di sini" dan tidak diklik; tautan Portal GezyLogin
 * selalu di bawah, juga bila daftar gagal diambil.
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
  const ikon = app.icon;
  const isUrl = ikon?.startsWith("http://") || ikon?.startsWith("https://");
  return (
    <span className="flex h-11 w-11 flex-none items-center justify-center overflow-hidden rounded-xl bg-brand-accent text-xl font-extrabold text-white">
      {isUrl ? (
        // Ikon dari pusat (domain aplikasi Gezy lain); <img> biasa
        // supaya tidak perlu mendaftarkan domain ke next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={ikon!} alt="" className="h-full w-full object-cover" />
      ) : ikon ? (
        ikon
      ) : (
        app.name.trim().charAt(0).toUpperCase() || "G"
      )}
    </span>
  );
}

export function AppSwitcher({
  panelAlign = "right",
}: {
  /** "left" untuk header sidebar desktop: panel membuka ke kanan
   * menimpa isi, karena sidebar lebih sempit dari panel. */
  panelAlign?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [keadaan, setKeadaan] = useState<Keadaan>({ status: "belum" });
  const rootRef = useRef<HTMLDivElement>(null);

  // Tutup saat klik di luar panel atau tekan Escape.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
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
    <div ref={rootRef} className="relative flex">
      <button
        type="button"
        onClick={toggle}
        aria-label="Aplikasi"
        aria-haspopup="true"
        aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
      >
        <LayoutGrid className="h-6 w-6" />
      </button>

      {open && (
        <div
          className={cn(
            "absolute top-[calc(100%+8px)] z-50 w-[308px] max-w-[calc(100vw-24px)] rounded-2xl border border-gray-200 bg-white p-3 shadow-xl",
            panelAlign === "left" ? "left-0" : "right-0"
          )}
        >
          <p className="mx-1 mb-2.5 mt-0.5 text-[13px] font-bold text-gray-500">
            Aplikasi Gezy
          </p>

          {keadaan.status === "memuat" || keadaan.status === "belum" ? (
            <p className="m-1 py-2.5 text-center text-sm text-gray-500">
              Memuat aplikasi…
            </p>
          ) : keadaan.status === "gagal" || keadaan.apps.length === 0 ? (
            <p className="m-1 py-2.5 text-center text-sm text-gray-500">
              Daftar aplikasi belum tersedia.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {keadaan.apps.map((app) => {
                const isi = (
                  <>
                    <IkonAplikasi app={app} />
                    <span className="text-[13px] leading-tight [overflow-wrap:anywhere]">
                      {app.name}
                    </span>
                    {app.di_sini && (
                      <span className="text-[11px] font-bold text-brand-accent">
                        Di sini
                      </span>
                    )}
                  </>
                );
                const kelas = cn(
                  "flex min-h-11 flex-col items-center gap-1.5 rounded-xl border border-transparent px-1 pb-2.5 pt-3 text-center text-gray-900",
                  app.di_sini && "border-brand-accent bg-gray-50"
                );
                return app.di_sini || !app.href ? (
                  <div
                    key={app.client_id || app.name}
                    className={kelas}
                    aria-current={app.di_sini ? "true" : undefined}
                  >
                    {isi}
                  </div>
                ) : (
                  <a
                    key={app.client_id || app.name}
                    href={app.href}
                    className={cn(kelas, "no-underline hover:bg-gray-100")}
                  >
                    {isi}
                  </a>
                );
              })}
            </div>
          )}

          <a
            href={portal}
            className="mt-2.5 flex min-h-11 items-center justify-center border-t border-gray-200 px-3 py-2.5 text-center text-sm text-gray-900 no-underline hover:rounded-b-[10px] hover:bg-gray-100"
          >
            Portal GezyLogin
          </a>
        </div>
      )}
    </div>
  );
}
