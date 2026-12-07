import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { ChevronRight } from "lucide-react";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await db.siteSettings.findFirst();

  const title = settings?.aboutTitle || "Tentang Kami";
  const siteName = settings?.siteName || "Situs Saya";

  return {
    title,
    description: `${siteName} - ${title}. Kenali kami lebih dekat.`,
    openGraph: {
      title: `${title} | ${siteName}`,
      description: `${siteName} - ${title}. Kenali kami lebih dekat.`,
      url: `${BASE_URL}/tentang`,
      type: "website",
    },
    alternates: {
      canonical: `${BASE_URL}/tentang`,
    },
  };
}

export default async function HakkimdaPage() {
  const settings = await db.siteSettings.findFirst();

  const aboutTitle = settings?.aboutTitle || "Tentang Kami";
  const aboutContent = settings?.aboutContent || "";
  const aboutImage = settings?.aboutImage || null;
  const siteName = settings?.siteName || "Situs Saya";

  return (
    <>
      {/* JSON-LD */}
      <BreadcrumbJsonLd
        items={[
          { name: "Beranda", url: BASE_URL },
          { name: aboutTitle, url: `${BASE_URL}/tentang` },
        ]}
      />

      <div>
        {/* Breadcrumb */}
        <div className="bg-gray-50 border-b border-gray-200">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-brand-accent">
                Beranda
              </Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-gray-900 font-medium">{aboutTitle}</span>
            </nav>
          </div>
        </div>

        {/* Hero Section */}
        <section className="bg-gradient-to-br from-brand-primary to-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-4xl font-bold text-gray-900">{aboutTitle}</h1>
              <p className="mt-4 text-lg text-gray-600">
                {siteName} - Layanan Profesional
              </p>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              className={`flex flex-col gap-12 lg:gap-16 ${
                aboutImage ? "lg:flex-row lg:items-start" : ""
              }`}
            >
              {/* Image */}
              {aboutImage && (
                <div className="lg:w-2/5 lg:sticky lg:top-24">
                  <div className="relative">
                    {/* Decorative frame */}
                    <div className="absolute -inset-4 bg-gradient-to-br from-brand-primary to-brand-secondary/30 rounded-3xl transform rotate-2" />
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-soft-xl">
                      <Image
                        src={aboutImage}
                        alt={aboutTitle}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                        priority
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Content */}
              <div className={aboutImage ? "lg:w-3/5" : "max-w-4xl mx-auto"}>
                {aboutContent ? (
                  <div
                    className="prose prose-lg prose-gray max-w-none"
                    dangerouslySetInnerHTML={{ __html: aboutContent }}
                  />
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">
                      Konten tentang kami belum ditambahkan. Anda dapat mengeditnya melalui panel admin.
                    </p>
                    <Link
                      href="/admin/settings/homepage/about"
                      className="mt-4 inline-flex items-center text-brand-accent hover:text-brand-secondary"
                    >
                      Buka Panel Admin →
                    </Link>
                  </div>
                )}

                {/* CTA Card */}
                {aboutContent && (
                  <div className="mt-12 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary/30 p-8">
                    <h3 className="text-xl font-semibold text-gray-900">
                      Ingin Menghubungi Kami?
                    </h3>
                    <p className="mt-2 text-gray-600">
                      Hubungi kami sekarang untuk mendapatkan dukungan profesional.
                    </p>
                    <Link
                      href="/kontak"
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-accent px-6 py-3 text-base font-semibold text-white shadow-soft hover:shadow-glow transition-all duration-300"
                    >
                      Hubungi Kami
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
