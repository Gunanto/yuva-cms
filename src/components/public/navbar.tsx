"use client";

import { cn } from "@/lib/utils";
import { ChevronDown, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface NavItem {
  id: string;
  title: string;
  slug: string;
  children?: NavItem[];
}

interface NavbarProps {
  items: NavItem[];
  siteName: string;
  logo: string | null;
}

export function Navbar({ items, siteName, logo }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2">
              {logo ? (
                <Image
                  src={logo}
                  alt={siteName}
                  width={40}
                  height={40}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <div className="h-10 w-10 rounded-lg bg-brand-accent flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {siteName.charAt(0)}
                  </span>
                </div>
              )}
              <span className="text-xl font-bold text-gray-900">
                {siteName}
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-1">
            <Link
              href="/"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors"
            >
              Ana Sayfa
            </Link>

            {items.map((item) => (
              <div key={item.id} className="relative">
                {item.children && item.children.length > 0 ? (
                  // Dropdown menu
                  <div
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.id)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      className={cn(
                        "flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors",
                        openDropdown === item.id && "text-brand-accent"
                      )}
                    >
                      {item.title}
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform",
                          openDropdown === item.id && "rotate-180"
                        )}
                      />
                    </button>

                    {/* Dropdown */}
                    <div
                      className={cn(
                        "absolute left-0 top-full pt-2 opacity-0 invisible transition-all duration-200",
                        openDropdown === item.id && "opacity-100 visible"
                      )}
                    >
                      <div className="w-56 rounded-lg border border-gray-200 bg-white py-2 shadow-lg">
                        {/* Parent link */}
                        <Link
                          href={`/${item.slug}`}
                          className="block px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
                        >
                          {item.title} - Genel
                        </Link>
                        <div className="my-1 border-t border-gray-100" />
                        {/* Children */}
                        {item.children.map((child) => (
                          <Link
                            key={child.id}
                            href={`/${item.slug}/${child.slug}`}
                            className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          >
                            {child.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  // Simple link
                  <Link
                    href={`/${item.slug}`}
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors"
                  >
                    {item.title}
                  </Link>
                )}
              </div>
            ))}

            <Link
              href="/blog"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors"
            >
              Blog
            </Link>

            <Link
              href="/iletisim"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors"
            >
              İletişim
            </Link>
          </div>

          {/* CTA Button */}
          <div className="hidden md:block">
            <Link
              href="/iletisim"
              className="inline-flex items-center justify-center rounded-lg bg-brand-accent px-4 py-2 text-sm font-medium text-white hover:bg-brand-secondary transition-colors"
            >
              Randevu Al
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2 text-gray-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          className={cn(
            "md:hidden overflow-hidden transition-all duration-300",
            mobileMenuOpen ? "max-h-screen pb-4" : "max-h-0"
          )}
        >
          <div className="space-y-1 pt-2">
            <Link
              href="/"
              className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Ana Sayfa
            </Link>

            {items.map((item) => (
              <div key={item.id}>
                {item.children && item.children.length > 0 ? (
                  <>
                    <button
                      className="flex w-full items-center justify-between px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                      onClick={() =>
                        setOpenDropdown(
                          openDropdown === item.id ? null : item.id
                        )
                      }
                    >
                      {item.title}
                      <ChevronDown
                        className={cn(
                          "h-5 w-5 transition-transform",
                          openDropdown === item.id && "rotate-180"
                        )}
                      />
                    </button>
                    <div
                      className={cn(
                        "overflow-hidden transition-all duration-200",
                        openDropdown === item.id ? "max-h-96" : "max-h-0"
                      )}
                    >
                      <Link
                        href={`/${item.slug}`}
                        className="block px-8 py-2 text-sm text-gray-600 hover:text-gray-900"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item.title} - Genel
                      </Link>
                      {item.children.map((child) => (
                        <Link
                          key={child.id}
                          href={`/${item.slug}/${child.slug}`}
                          className="block px-8 py-2 text-sm text-gray-600 hover:text-gray-900"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {child.title}
                        </Link>
                      ))}
                    </div>
                  </>
                ) : (
                  <Link
                    href={`/${item.slug}`}
                    className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.title}
                  </Link>
                )}
              </div>
            ))}

            <Link
              href="/blog"
              className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Blog
            </Link>

            <Link
              href="/iletisim"
              className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              İletişim
            </Link>

            <div className="pt-2 px-4">
              <Link
                href="/iletisim"
                className="block w-full text-center rounded-lg bg-brand-accent px-4 py-2 text-base font-medium text-white hover:bg-brand-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Randevu Al
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
