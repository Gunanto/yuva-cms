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
  Menu,
  X,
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
import { version as appVersion } from "../../../package.json";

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

// Komponen di luar AdminSidebar (bukan dibuat saat render) supaya
// state pengalih aplikasi di header tidak ter-reset tiap render ulang.
function NavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: MenuItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
  return (
      <Link
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
          isActive
            ? "bg-brand-accent text-white shadow-sm"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        )}
      >
        <item.icon className="h-5 w-5" />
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

function SidebarContent({
  pathname,
  canManageUsers,
  hanyaLihat,
  onNavigate,
  namaSekolah,
  footerPanel,
  akun,
}: {
  pathname: string;
  canManageUsers: boolean;
  hanyaLihat: boolean;
  onNavigate: () => void;
  namaSekolah: string;
  footerPanel: string;
  akun: AkunHeader;
}) {
  return (
    <>
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-gray-200 px-4 py-3 lg:px-4">
        <Link
          href="/admin/dashboard"
          className="flex min-w-0 items-center gap-2"
        >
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
            {hanyaLihat && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                <Eye className="h-3 w-3" />
                Hanya lihat
              </span>
            )}
          </span>
        </Link>
        <div className="flex items-center justify-end gap-1">
          {/* Baris kontrol header kanan: tema, pengalih, foto akun.
              Di HP pengalih aplikasi ada di bilah atas; di sidebar
              panelnya tidak muat. Desktop: panel membuka ke kanan. */}
          <ThemeToggle className="hidden lg:inline-flex" />
          <div className="hidden lg:flex">
            <AppSwitcher panelAlign="left" namaSekolah={namaSekolah} />
          </div>
          <div className="hidden lg:flex">
            <MenuAkun akun={akun} />
          </div>
          <button
            className="lg:hidden p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
            onClick={onNavigate}
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {/* Dasbor */}
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
            pathname === "/admin/dashboard"
              ? "bg-brand-accent text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          )}
        >
          <LayoutDashboard className="h-5 w-5" />
          Dasbor
        </Link>

        {/* Content Section */}
        <SectionLabel>Konten</SectionLabel>
        <div className="space-y-1">
          {contentMenu.map((item) => (
            <NavLink key={item.name} item={item} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </div>

        {/* Appearance Section */}
        <SectionLabel>Tampilan</SectionLabel>
        <div className="space-y-1">
          {appearanceMenu.map((item) => (
            <NavLink key={item.name} item={item} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </div>

        {/* Settings Section */}
        <SectionLabel>Pengaturan</SectionLabel>
        <div className="space-y-1">
          {settingsMenu.map((item) => (
            <NavLink key={item.name} item={item} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </div>

        {/* Management Section - Only for SUPER_ADMIN and ADMIN */}
        {canManageUsers && (
          <>
            <SectionLabel>Manajemen</SectionLabel>
            <div className="space-y-1">
              {managementMenu.map((item) => (
                <NavLink key={item.name} item={item} pathname={pathname} onNavigate={onNavigate} />
              ))}
            </div>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-200 p-3">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-5 w-5" />
          Keluar
        </button>
        <p className="px-3 pt-2 text-center text-xs text-gray-400">
          {footerPanel}
        </p>
        <p className="px-3 text-center text-xs text-gray-400">
          Versi {appVersion}
        </p>
      </div>
    </>
  );
}

export function AdminSidebar({
  namaSekolah,
  footerPanel,
}: {
  namaSekolah: string;
  footerPanel: string;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 lg:hidden">
        <Link
          href="/admin/dashboard"
          className="flex min-w-0 items-center gap-2"
        >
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
            {hanyaLihat && (
              <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                <Eye className="h-3 w-3" />
                Hanya lihat
              </span>
            )}
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <AppSwitcher namaSekolah={namaSekolah} />
          <MenuAkun akun={akun} />
          <button
            className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka menu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-screen w-72 bg-white shadow-xl transform transition-transform duration-300 ease-out lg:hidden",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          <SidebarContent
            pathname={pathname}
            canManageUsers={canManageUsers}
            hanyaLihat={hanyaLihat}
            onNavigate={closeMobileMenu}
            namaSekolah={namaSekolah}
            footerPanel={footerPanel}
            akun={akun}
          />
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-gray-200 bg-white lg:block">
        <div className="flex h-full flex-col">
          <SidebarContent
            pathname={pathname}
            canManageUsers={canManageUsers}
            hanyaLihat={hanyaLihat}
            onNavigate={closeMobileMenu}
            namaSekolah={namaSekolah}
            footerPanel={footerPanel}
            akun={akun}
          />
        </div>
      </aside>
    </>
  );
}
