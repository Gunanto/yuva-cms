"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-primary via-white to-brand-secondary/20 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* 404 Illustration */}
        <div className="relative mb-8">
          <div className="text-[180px] sm:text-[220px] font-bold text-brand-accent/10 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-white shadow-soft-xl flex items-center justify-center">
              <Search className="w-16 h-16 sm:w-20 sm:h-20 text-brand-accent/50" />
            </div>
          </div>
        </div>

        {/* Content */}
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
          Halaman yang Anda cari tidak ada, telah dipindahkan, atau telah dihapus.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-6 py-3 text-base font-semibold text-white shadow-soft hover:shadow-glow transition-all duration-300"
          >
            <Home className="w-5 h-5" />
            Kembali ke Beranda
          </Link>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-6 py-3 text-base font-semibold text-gray-700 hover:border-brand-accent hover:text-brand-accent transition-all duration-300"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali
          </button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">
            Mungkin Anda ingin melihat ini?
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/blog"
              className="text-brand-accent hover:text-brand-secondary font-medium"
            >
              Blog
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/tentang"
              className="text-brand-accent hover:text-brand-secondary font-medium"
            >
              Tentang Kami
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/kontak"
              className="text-brand-accent hover:text-brand-secondary font-medium"
            >
              Kontak
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
