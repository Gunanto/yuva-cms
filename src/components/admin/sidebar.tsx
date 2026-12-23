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
}: {
  pathname: string;
  canManageUsers: boolean;
  hanyaLihat: boolean;
  onNavigate: () => void;
  namaSekolah: string;
  footerPanel: string;
}) {
  return (
    <>
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4 lg:px-6">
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
        <div className="flex items-center">
          {/* Di HP pengalih aplikasi ada di bilah atas; di sidebar
              panelnya tidak muat. Desktop: panel membuka ke kanan. */}
          <ThemeToggle className="hidden lg:inline-flex" />
          <div className="hidden lg:flex">
            <AppSwitcher panelAlign="left" namaSekolah={namaSekolah} />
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
        <div className="flex items-center">
          <ThemeToggle />
          <AppSwitcher namaSekolah={namaSekolah} />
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
          />
        </div>
      </aside>
    </>
  );
}
