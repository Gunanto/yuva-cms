"use client";

import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { ChevronDown, Menu, X, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

interface PageChild {
  id: string;
  title: string;
  slug: string;
}

interface Page {
  id: string;
  title: string;
  slug: string;
  children?: PageChild[];
}

interface NavItem {
  id: string;
  title: string;
  href: string | null;
  type: "INTERNAL" | "EXTERNAL" | "PAGE";
  openInNewTab: boolean;
  page: Page | null;
}

interface NavbarProps {
  items: NavItem[];
  siteName: string;
  logo: string | null;
}

export function Navbar({ items, siteName, logo }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const renderDesktopItem = (item: NavItem) => {
    // PAGE type with children = dropdown
    if (item.type === "PAGE" && item.page) {
      const hasChildren = item.page.children && item.page.children.length > 0;

      if (hasChildren) {
        return (
          <div
            key={item.id}
            className="relative group"
            onMouseEnter={() => setOpenDropdown(item.id)}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              className={cn(
                "relative flex items-center gap-1.5 px-3 lg:px-5 py-2.5 text-sm font-medium transition-all duration-300",
                openDropdown === item.id
                  ? "text-brand-accent"
                  : "text-gray-600 hover:text-gray-900",
              )}
            >
              {item.title}
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-300",
                  openDropdown === item.id && "rotate-180",
                )}
              />
              {/* Hover indicator */}
              <span
                className={cn(
                  "absolute bottom-0 left-5 right-5 h-0.5 bg-brand-accent rounded-full transition-all duration-300",
                  openDropdown === item.id
                    ? "opacity-100 scale-x-100"
                    : "opacity-0 scale-x-0",
                )}
              />
            </button>

            <div
              className={cn(
                "absolute left-1/2 -translate-x-1/2 top-full pt-3 transition-all duration-300",
                openDropdown === item.id
                  ? "opacity-100 visible translate-y-0"
                  : "opacity-0 invisible -translate-y-2 pointer-events-none",
              )}
            >
              <div className="relative min-w-[220px] rounded-xl bg-white py-2 shadow-xl shadow-black/10 ring-1 ring-black/5">
                <div className="relative">
                  {item.page.children!.map((child) => (
                    <Link
                      key={child.id}
                      href={`/${item.page!.slug}/${child.slug}`}
                      className="block px-4 py-2.5 text-sm text-gray-600 hover:text-brand-accent hover:bg-gray-50 transition-colors duration-200"
                    >
                      {child.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      }

      // PAGE without children = simple link
      return (
        <Link
          key={item.id}
          href={`/${item.page.slug}`}
          className="group relative px-3 lg:px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-300"
        >
          {item.title}
          <span className="absolute bottom-0 left-5 right-5 h-0.5 bg-brand-accent rounded-full transition-all duration-300 opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100" />
        </Link>
      );
    }

    // EXTERNAL type
    if (item.type === "EXTERNAL" && item.href) {
      return (
        <a
          key={item.id}
          href={item.href}
          target={item.openInNewTab ? "_blank" : undefined}
          rel={item.openInNewTab ? "noopener noreferrer" : undefined}
          className="group relative flex items-center gap-1.5 px-3 lg:px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-300"
        >
          {item.title}
          <ExternalLink className="h-3.5 w-3.5 opacity-40 group-hover:opacity-70 transition-opacity" />
          <span className="absolute bottom-0 left-5 right-5 h-0.5 bg-brand-accent rounded-full transition-all duration-300 opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100" />
        </a>
      );
    }

    // INTERNAL type (default)
    return (
      <Link
        key={item.id}
        href={item.href || "/"}
        className="group relative px-3 lg:px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-300"
      >
        {item.title}
        <span className="absolute bottom-0 left-5 right-5 h-0.5 bg-brand-accent rounded-full transition-all duration-300 opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100" />
      </Link>
    );
  };

  const renderMobileItem = (item: NavItem) => {
    // PAGE type with children = accordion
    if (item.type === "PAGE" && item.page) {
      const hasChildren = item.page.children && item.page.children.length > 0;

      if (hasChildren) {
        return (
          <div key={item.id}>
            <button
              className={cn(
                "flex w-full items-center justify-between px-6 py-4 text-lg font-medium transition-all duration-300",
                openDropdown === item.id ? "text-brand-accent" : "text-gray-800",
              )}
              onClick={() =>
                setOpenDropdown(openDropdown === item.id ? null : item.id)
              }
            >
              {item.title}
              <ChevronDown
                className={cn(
                  "h-5 w-5 transition-transform duration-300",
                  openDropdown === item.id && "rotate-180",
                )}
              />
            </button>
            <div
              className={cn(
                "overflow-hidden transition-all duration-300 ease-in-out bg-gray-50",
                openDropdown === item.id ? "max-h-96" : "max-h-0",
              )}
            >
              <div className="py-2">
                {item.page.children!.map((child) => (
                  <Link
                    key={child.id}
                    href={`/${item.page!.slug}/${child.slug}`}
                    className="block px-8 py-3 text-base text-gray-600 hover:text-brand-accent transition-colors duration-200"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {child.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        );
      }

      // PAGE without children
      return (
        <Link
          key={item.id}
          href={`/${item.page.slug}`}
          className="block px-6 py-4 text-lg font-medium text-gray-800 hover:text-brand-accent transition-colors duration-200"
          onClick={() => setMobileMenuOpen(false)}
        >
          {item.title}
        </Link>
      );
    }

    // EXTERNAL type
    if (item.type === "EXTERNAL" && item.href) {
      return (
        <a
          key={item.id}
          href={item.href}
          target={item.openInNewTab ? "_blank" : undefined}
          rel={item.openInNewTab ? "noopener noreferrer" : undefined}
          className="flex items-center gap-2 px-6 py-4 text-lg font-medium text-gray-800 hover:text-brand-accent transition-colors duration-200"
          onClick={() => setMobileMenuOpen(false)}
        >
          {item.title}
          <ExternalLink className="h-4 w-4 opacity-50" />
        </a>
      );
    }

    // INTERNAL type
    return (
      <Link
        key={item.id}
        href={item.href || "/"}
        className="block px-6 py-4 text-lg font-medium text-gray-800 hover:text-brand-accent transition-colors duration-200"
        onClick={() => setMobileMenuOpen(false)}
      >
        {item.title}
      </Link>
    );
  };

  // Find CTA button (contact page)
  const ctaItem = items.find(
    (item) =>
      item.type === "INTERNAL" &&
      (item.href === "/kontak"),
  );

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm"
            : "bg-white",
        )}
      >
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            {/* Logo */}
            <div className="min-w-0 shrink">
              <Link href="/" className="flex items-center gap-3 group">
                {logo ? (
                  <Image
                    src={logo}
                    alt={siteName}
                    width={48}
                    height={48}
                    className="h-12 w-auto object-contain"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-brand-accent to-brand-secondary flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {siteName.charAt(0)}
                    </span>
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="block max-w-[46vw] truncate text-xl font-bold text-gray-900 sm:max-w-none">
                    {siteName}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">
                    Kec. Punggur, Lampung Tengah
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex md:items-center">
              {items.map(renderDesktopItem)}
            </div>

            <ThemeToggle />

            {/* CTA Button */}
            {ctaItem && (
              <div className="hidden md:block">
                <Link
                  href={ctaItem.href || "/kontak"}
                  className="inline-flex items-center justify-center rounded-full bg-brand-accent px-6 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-brand-accent/90 hover:shadow-lg hover:shadow-brand-accent/25"
                >
                  Kontak
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              type="button"
              className={cn(
                "md:hidden relative z-50 p-2.5 rounded-lg transition-colors duration-300",
                mobileMenuOpen
                  ? "text-white"
                  : "text-gray-700 hover:bg-gray-100",
              )}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Navigation - Fixed Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 md:hidden transition-all duration-300",
          mobileMenuOpen
            ? "opacity-100 visible"
            : "opacity-0 invisible pointer-events-none",
        )}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Menu Panel */}
        <div
          className={cn(
            "absolute top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl transition-transform duration-300 ease-out",
            mobileMenuOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          {/* Menu Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
            <span className="text-lg font-semibold text-gray-900">Menu</span>
          </div>

          {/* Menu Items */}
          <div className="overflow-y-auto h-[calc(100%-140px)]">
            <div className="py-2 divide-y divide-gray-100">
              {items.map(renderMobileItem)}
            </div>
          </div>

          {/* Mobile CTA */}
          {ctaItem && (
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100">
              <Link
                href={ctaItem.href || "/kontak"}
                className="flex items-center justify-center gap-2 w-full rounded-full bg-brand-accent px-6 py-4 text-base font-semibold text-white transition-all duration-300 active:scale-95"
                onClick={() => setMobileMenuOpen(false)}
              >
                Kontak
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
