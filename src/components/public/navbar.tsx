"use client";

import { cn } from "@/lib/utils";
import { ChevronDown, Menu, X } from "lucide-react";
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

  const renderDesktopItem = (item: NavItem) => {
    // PAGE type with children = dropdown
    if (item.type === "PAGE" && item.page) {
      const hasChildren = item.page.children && item.page.children.length > 0;

      if (hasChildren) {
        return (
          <div
            key={item.id}
            className="relative"
            onMouseEnter={() => setOpenDropdown(item.id)}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              className={cn(
                "flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                openDropdown === item.id
                  ? "text-brand-accent bg-brand-primary/50"
                  : "text-gray-700 hover:text-brand-accent hover:bg-gray-50"
              )}
            >
              {item.title}
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  openDropdown === item.id && "rotate-180"
                )}
              />
            </button>

            <div
              className={cn(
                "absolute left-0 top-full pt-3 transition-all duration-200",
                openDropdown === item.id
                  ? "opacity-100 visible translate-y-0"
                  : "opacity-0 invisible -translate-y-2"
              )}
            >
              <div className="w-56 rounded-2xl border border-gray-100 bg-white/95 backdrop-blur-lg py-2 shadow-soft-lg">
                {item.page.children!.map((child) => (
                  <Link
                    key={child.id}
                    href={`/${item.page!.slug}/${child.slug}`}
                    className="block px-4 py-2.5 text-sm text-gray-600 hover:text-brand-accent hover:bg-brand-primary/20 transition-colors"
                  >
                    {child.title}
                  </Link>
                ))}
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
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent hover:bg-gray-50 rounded-lg transition-all duration-200"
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
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent hover:bg-gray-50 rounded-lg transition-all duration-200"
        >
          {item.title}
        </a>
      );
    }

    // INTERNAL type (default)
    return (
      <Link
        key={item.id}
        href={item.href || "/"}
        className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent hover:bg-gray-50 rounded-lg transition-all duration-200"
      >
        {item.title}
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
                "flex w-full items-center justify-between px-4 py-3 text-base font-medium rounded-xl transition-all duration-200",
                openDropdown === item.id
                  ? "text-brand-accent bg-brand-primary/50"
                  : "text-gray-700 hover:bg-gray-50"
              )}
              onClick={() => setOpenDropdown(openDropdown === item.id ? null : item.id)}
            >
              {item.title}
              <ChevronDown
                className={cn(
                  "h-5 w-5 transition-transform duration-200",
                  openDropdown === item.id && "rotate-180"
                )}
              />
            </button>
            <div
              className={cn(
                "overflow-hidden transition-all duration-300",
                openDropdown === item.id ? "max-h-96" : "max-h-0"
              )}
            >
              <div className="pl-4 mt-1 space-y-1">
                {item.page.children!.map((child) => (
                  <Link
                    key={child.id}
                    href={`/${item.page!.slug}/${child.slug}`}
                    className="block px-4 py-2.5 text-sm text-gray-600 hover:text-brand-accent rounded-lg hover:bg-brand-primary/20"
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
          className="block px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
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
          className="block px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
          onClick={() => setMobileMenuOpen(false)}
        >
          {item.title}
        </a>
      );
    }

    // INTERNAL type
    return (
      <Link
        key={item.id}
        href={item.href || "/"}
        className="block px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
        onClick={() => setMobileMenuOpen(false)}
      >
        {item.title}
      </Link>
    );
  };

  // Find CTA button (contact page)
  const ctaItem = items.find(
    (item) => item.type === "INTERNAL" && (item.href === "/contact" || item.href === "/iletisim")
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-white/80 backdrop-blur-lg border-b border-gray-100 shadow-soft"
          : "bg-white/50 backdrop-blur-sm border-b border-transparent"
      )}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between py-3">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-3 group">
              {logo ? (
                <Image
                  src={logo}
                  alt={siteName}
                  width={44}
                  height={44}
                  className="h-11 w-auto object-contain transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-brand-accent to-brand-secondary flex items-center justify-center shadow-soft transition-transform group-hover:scale-105">
                  <span className="text-white font-bold text-lg">
                    {siteName.charAt(0)}
                  </span>
                </div>
              )}
              <span className="text-xl font-bold text-gray-900 group-hover:text-brand-accent transition-colors">
                {siteName}
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-1">
            {items.map(renderDesktopItem)}
          </div>

          {/* CTA Button */}
          {ctaItem && (
            <div className="hidden md:block">
              <Link
                href={ctaItem.href || "/contact"}
                className="btn-modern inline-flex items-center justify-center rounded-xl bg-brand-accent px-6 py-2.5 text-sm font-semibold text-white shadow-soft hover:shadow-glow hover:scale-105 transition-all duration-300"
              >
                İletişim
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            className={cn(
              "md:hidden p-2.5 rounded-xl transition-all duration-200",
              mobileMenuOpen
                ? "bg-brand-primary text-brand-accent"
                : "text-gray-700 hover:bg-gray-100"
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

        {/* Mobile Navigation */}
        <div
          className={cn(
            "md:hidden overflow-hidden transition-all duration-300 ease-in-out",
            mobileMenuOpen ? "max-h-screen pb-6" : "max-h-0"
          )}
        >
          <div className="space-y-1 pt-2 pb-4">
            {items.map(renderMobileItem)}
          </div>

          {ctaItem && (
            <div className="px-2">
              <Link
                href={ctaItem.href || "/contact"}
                className="block w-full text-center rounded-xl bg-brand-accent px-6 py-3.5 text-base font-semibold text-white shadow-soft hover:shadow-glow transition-all duration-300"
                onClick={() => setMobileMenuOpen(false)}
              >
                İletişim
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
