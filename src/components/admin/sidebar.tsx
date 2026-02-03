"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Stethoscope,
  Settings,
  LogOut,
  ChevronDown,
  Globe,
  Palette,
  Phone,
  Share2,
  Menu,
  X,
  Navigation,
  Home,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "next-auth/react";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Blog Yazıları", href: "/admin/posts", icon: FileText },
  { name: "Sayfalar", href: "/admin/pages", icon: Stethoscope },
  { name: "SSS", href: "/admin/faqs", icon: HelpCircle },
];

const settingsSubMenu = [
  { name: "Genel", href: "/admin/settings/general", icon: Globe },
  { name: "Marka", href: "/admin/settings/branding", icon: Palette },
  { name: "İletişim", href: "/admin/settings/contact", icon: Phone },
  { name: "Sosyal Medya", href: "/admin/settings/social", icon: Share2 },
  { name: "Navigasyon", href: "/admin/settings/navigation", icon: Navigation },
  { name: "Ana Sayfa", href: "/admin/settings/homepage", icon: Home },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(pathname.startsWith("/admin/settings"));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isSettingsActive = pathname.startsWith("/admin/settings");

  const SidebarContent = () => (
    <>
      <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4 lg:px-6">
        <Link href="/admin/dashboard" className="text-xl font-bold text-gray-900">
          Admin Panel
        </Link>
        <button
          className="lg:hidden p-2 text-gray-500 hover:text-gray-700"
          onClick={() => setMobileMenuOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-brand-primary text-brand-accent"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}

        {/* Settings Dropdown */}
        <div>
          <button
            onClick={() => setSettingsOpen(!settingsOpen)}
            className={cn(
              "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isSettingsActive
                ? "bg-brand-primary text-brand-accent"
                : "text-gray-700 hover:bg-gray-100"
            )}
          >
            <span className="flex items-center gap-3">
              <Settings className="h-5 w-5" />
              Ayarlar
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                settingsOpen && "rotate-180"
              )}
            />
          </button>

          <div
            className={cn(
              "overflow-hidden transition-all duration-200",
              settingsOpen ? "max-h-96 mt-1" : "max-h-0"
            )}
          >
            <div className="ml-4 space-y-1 border-l border-gray-200 pl-3">
              {settingsSubMenu.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-brand-primary text-brand-accent"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      <div className="border-t border-gray-200 p-3">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
        >
          <LogOut className="h-5 w-5" />
          Çıkış Yap
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 lg:hidden">
        <Link href="/admin/dashboard" className="text-xl font-bold text-gray-900">
          Admin Panel
        </Link>
        <button
          className="p-2 text-gray-500 hover:text-gray-700"
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-screen w-64 border-r border-gray-200 bg-white transform transition-transform duration-300 lg:hidden",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          <SidebarContent />
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-gray-200 bg-white lg:block">
        <div className="flex h-full flex-col">
          <SidebarContent />
        </div>
      </aside>
    </>
  );
}
