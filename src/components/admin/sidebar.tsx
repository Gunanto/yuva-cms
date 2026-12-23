"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  FileStack,
  LogOut,
  Globe,
  Palette,
  Phone,
  Share2,
  Navigation,
  Home,
  HelpCircle,
  Users,
  MessageSquare,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "next-auth/react";
import { AppSwitcher } from "./app-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * Shell panel admin pola keluarga Gezy (0.7.9, kata Pak Gun
 * 23 Des 2026 menyusul GezyTeach 1.9.1): header fixed semua lebar
 * (brand kiri; kanan peluncur grid model GezyCBT, tema ikon,
 * avatar foto), sidebar kiri fixed 212px laptop/iPad (≥769px) di
 * bawah header tanpa footer/peluncur di dalamnya, bar ikon bawah
 * fixed di HP (≤768px). Footer dua baris (teks pusat + Versi)
 * dirender layout: fixed di tengah laptop/iPad, mengalir di HP.
 * Situs publik tidak disentuh.
 */

const contentMenu = [
  { name: "Artikel Blog", href: "/admin/posts", icon: FileText },
  { name: "Halaman", href: "/admin/pages", icon: FileStack },
  { name: "FAQ", href: "/admin/faqs", icon: HelpCircle },
  { name: "Formulir Kontak", href: "/admin/contact", icon: MessageSquare },
];

const appearanceMenu = [
  { name: "Beranda", href: "/admin/settings/homepage", icon: Home },
  { name: "Navigasi", href: "/admin/settings/navigation", icon: Navigation },
  { name: "Merek", href: "/admin/settings/branding", icon: Palette },
];

const settingsMenu = [
  { name: "Umum", href: "/admin/settings/general", icon: Globe },
  { name: "Kontak", href: "/admin/settings/contact", icon: Phone },
  { name: "Media Sosial", href: "/admin/settings/social", icon: Share2 },
];

const managementMenu = [
  { name: "Pengguna", href: "/admin/users", icon: Users },
];

type MenuItem = { name: string; href: string; icon: React.ElementType };

const dasborItem: MenuItem = {
  name: "Dasbor",
  href: "/admin/dashboard",
  icon: LayoutDashboard,
};

function isAktif(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

// Komponen di luar AdminSidebar (bukan dibuat saat render) supaya
// state pengalih aplikasi di header tidak ter-reset tiap render ulang.
function NavLink({ item, pathname }: { item: MenuItem; pathname: string }) {
  const isActive = isAktif(pathname, item.href);
  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
        isActive
          ? "bg-brand-accent text-white shadow-sm"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      )}
    >
      <item.icon className="h-5 w-5 shrink-0" />
      {item.name}
    </Link>
  );
}

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  EDITOR: "Editor",
  VIEWER: "Hanya lihat",
};

export interface AkunHeader {
  name: string;
  email: string;
  role: string;
  foto_url: string | null;
  inisial: string;
}

/**
 * Bulatan foto pusat + menu akun di header kanan (0.7.8): salinan
 * foto GezyLogin menggantikan inisial nama; belum ada foto/gagal
 * dimuat tampil inisial. Klik membuka menu akun (nama, peran,
 * Keluar).
 */
function MenuAkun({ akun }: { akun: AkunHeader }) {
  const [terbuka, setTerbuka] = useState(false);
  const [fotoGagal, setFotoGagal] = useState(false);
  const tampilFoto = Boolean(akun.foto_url) && !fotoGagal;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setTerbuka((v) => !v)}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-gray-200 bg-gradient-to-br from-blue-600 to-[#1e3a5f] text-sm font-bold text-white hover:border-amber-500"
        title={akun.name ? `Akun ${akun.name}` : "Akun"}
        aria-label={akun.name ? `Akun ${akun.name}` : "Akun"}
        aria-haspopup="true"
        aria-expanded={terbuka}
      >
        <span aria-hidden="true">{akun.inisial || "?"}</span>
        {tampilFoto && (
          // Salinan foto lokal sesi sendiri; bukan next/image karena
          // rute berizin sesi dan ukuran bulatan tetap.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={akun.foto_url ?? undefined}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full rounded-full object-cover"
            onError={() => setFotoGagal(true)}
          />
        )}
      </button>
      {terbuka && (
        <>
          <button
            type="button"
            aria-label="Tutup menu akun"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setTerbuka(false)}
          />
          <div
            role="menu"
            aria-label="Menu akun"
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 rounded-xl border border-gray-200 bg-white p-3 shadow-lg"
          >
            <p className="truncate px-1 font-semibold text-gray-900">{akun.name}</p>
            <p className="truncate px-1 text-sm text-gray-500">
              {akun.email} ({ROLE_LABEL[akun.role] ?? akun.role})
            </p>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="mt-3 flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 py-2 mt-6 first:mt-0">
      <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
        {children}
      </span>
    </div>
  );
}

function Brand({
  namaSekolah,
  hanyaLihat,
}: {
  namaSekolah: string;
  hanyaLihat: boolean;
}) {
  return (
    <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-2">
      <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br from-brand-accent to-brand-secondary flex items-center justify-center">
        <span className="text-white font-bold text-sm">A</span>
      </div>
      <span className="min-w-0">
        <span className="block text-lg font-bold leading-tight text-gray-900">
          Admin
        </span>
        <span
          className="block truncate text-xs leading-tight text-gray-500"
          title={namaSekolah}
        >
          {namaSekolah}
        </span>
      </span>
      {hanyaLihat && (
        <span className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
          <Eye className="h-3 w-3" />
          Hanya lihat
        </span>
      )}
    </Link>
  );
}

export function AdminSidebar({ namaSekolah }: { namaSekolah: string }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const userRole = session?.user?.role;
  const canManageUsers = userRole === "SUPER_ADMIN" || userRole === "ADMIN";
  const hanyaLihat = userRole === "VIEWER";
  const akun: AkunHeader = {
    name: session?.user?.name ?? "",
    email: session?.user?.email ?? "",
    role: userRole ?? "",
    foto_url: session?.user?.foto_url ?? null,
    inisial: session?.user?.inisial ?? "?",
  };

  const menuBawah: MenuItem[] = [
    dasborItem,
    ...contentMenu,
    ...appearanceMenu,
    ...settingsMenu,
    ...(canManageUsers ? managementMenu : []),
  ];

  return (
    <>
      {/* Header fixed semua lebar: brand kiri; kanan peluncur grid
          model GezyCBT, tema ikon, avatar foto. */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 print:hidden">
        <Brand namaSekolah={namaSekolah} hanyaLihat={hanyaLihat} />
        <div className="flex shrink-0 items-center gap-1">
          <AppSwitcher namaSekolah={namaSekolah} />
          <ThemeToggle />
          <MenuAkun akun={akun} />
        </div>
      </header>

      {/* Sidebar kiri fixed 212px laptop/iPad di bawah header,
          berhenti di atas footer fixed; tanpa footer/peluncur. */}
      <aside className="fixed bottom-14 left-0 top-16 z-40 hidden w-[212px] border-r border-gray-200 bg-white min-[769px]:block print:hidden">
        <div className="flex h-full flex-col">
          <nav className="flex-1 overflow-y-auto px-3 py-4">
            <NavLink item={dasborItem} pathname={pathname} />

            <SectionLabel>Konten</SectionLabel>
            <div className="space-y-1">
              {contentMenu.map((item) => (
                <NavLink key={item.name} item={item} pathname={pathname} />
              ))}
            </div>

            <SectionLabel>Tampilan</SectionLabel>
            <div className="space-y-1">
              {appearanceMenu.map((item) => (
                <NavLink key={item.name} item={item} pathname={pathname} />
              ))}
            </div>

            <SectionLabel>Pengaturan</SectionLabel>
            <div className="space-y-1">
              {settingsMenu.map((item) => (
                <NavLink key={item.name} item={item} pathname={pathname} />
              ))}
            </div>

            {canManageUsers && (
              <>
                <SectionLabel>Manajemen</SectionLabel>
                <div className="space-y-1">
                  {managementMenu.map((item) => (
                    <NavLink key={item.name} item={item} pathname={pathname} />
                  ))}
                </div>
              </>
            )}
          </nav>

          <div className="border-t border-gray-200 p-3">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-5 w-5 shrink-0" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Bar ikon bawah fixed HP: semua menu, geser mendatar. */}
      <nav
        aria-label="Menu panel"
        className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-stretch overflow-x-auto border-t border-gray-200 bg-white min-[769px]:hidden print:hidden"
      >
        {menuBawah.map((item) => {
          const isActive = isAktif(pathname, item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-w-[64px] flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium leading-tight",
                isActive
                  ? "text-brand-accent"
                  : "text-gray-500 hover:text-gray-900"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="max-w-full truncate">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
