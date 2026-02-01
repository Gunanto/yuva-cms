"use client";

import { cn } from "@/lib/utils";
import { ChevronDown, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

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

            <div
              className={cn(
                "absolute left-0 top-full pt-2 opacity-0 invisible transition-all duration-200",
                openDropdown === item.id && "opacity-100 visible"
              )}
            >
              <div className="w-56 rounded-lg border border-gray-200 bg-white py-2 shadow-lg">
                <Link
                  href={`/${item.page.slug}`}
                  className="block px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
                >
                  {item.page.title} - Overview
                </Link>
                <div className="my-1 border-t border-gray-100" />
                {item.page.children!.map((child) => (
                  <Link
                    key={child.id}
                    href={`/${item.page!.slug}/${child.slug}`}
                    className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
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
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors"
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
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors"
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
        className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-accent transition-colors"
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
              className="flex w-full items-center justify-between px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
              onClick={() => setOpenDropdown(openDropdown === item.id ? null : item.id)}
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
                href={`/${item.page.slug}`}
                className="block px-8 py-2 text-sm text-gray-600 hover:text-gray-900"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.page.title} - Overview
              </Link>
              {item.page.children!.map((child) => (
                <Link
                  key={child.id}
                  href={`/${item.page!.slug}/${child.slug}`}
                  className="block px-8 py-2 text-sm text-gray-600 hover:text-gray-900"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {child.title}
                </Link>
              ))}
            </div>
          </div>
        );
      }

      // PAGE without children
      return (
        <Link
          key={item.id}
          href={`/${item.page.slug}`}
          className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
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
          className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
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
        className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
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
            {items.map(renderDesktopItem)}
          </div>

          {/* CTA Button */}
          {ctaItem && (
            <div className="hidden md:block">
              <Link
                href={ctaItem.href || "/contact"}
                className="inline-flex items-center justify-center rounded-lg bg-brand-accent px-4 py-2 text-sm font-medium text-white hover:bg-brand-secondary transition-colors"
              >
                Contact Us
              </Link>
            </div>
          )}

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
            {items.map(renderMobileItem)}

            {ctaItem && (
              <div className="pt-2 px-4">
                <Link
                  href={ctaItem.href || "/contact"}
                  className="block w-full text-center rounded-lg bg-brand-accent px-4 py-2 text-base font-medium text-white hover:bg-brand-secondary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Contact Us
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
