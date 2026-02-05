import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { ChevronRight } from "lucide-react";
import { DynamicIcon } from "@/components/ui";
import { MedicalServiceJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://drseldaunal.com";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const page = await db.page.findFirst({
    where: { slug, published: true, deletedAt: null },
  });

  if (!page) {
    return { title: "Sayfa Bulunamadı" };
  }

  const title = page.metaTitle || page.title;
  const description = page.metaDescription || page.description;

  return {
    title,
    description,
    keywords: page.metaKeywords || undefined,
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/${slug}`,
      images: page.ogImage ? [page.ogImage] : undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: `${BASE_URL}/${slug}`,
    },
  };
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params;

  const [page, settings] = await Promise.all([
    db.page.findFirst({
      where: { slug, published: true, deletedAt: null },
      include: {
        children: {
          where: { published: true, deletedAt: null },
          orderBy: { order: "asc" },
        },
      },
    }),
    db.siteSettings.findFirst(),
  ]);

  if (!page) {
    notFound();
  }

  const siteName = settings?.siteName || "Dr. Selda Ünal";
  const pageUrl = `${BASE_URL}/${slug}`;

  return (
    <>
      {/* JSON-LD Structured Data */}
      <MedicalServiceJsonLd
        name={page.title}
        description={page.metaDescription || page.description}
        url={pageUrl}
        provider={{
          name: siteName,
          url: BASE_URL,
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: BASE_URL },
          { name: page.title, url: pageUrl },
        ]}
      />

      <div>
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-brand-accent">
              Ana Sayfa
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-gray-900 font-medium">{page.title}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-primary to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold text-gray-900">{page.title}</h1>
            <p className="mt-4 text-lg text-gray-600">{page.description}</p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <div
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Quick Navigation */}
              {page.children.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Hızlı Navigasyon
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {page.children.map(
                      (child: { id: string; slug: string; title: string }) => (
                        <li key={child.id}>
                          <Link
                            href={`/${page.slug}/${child.slug}`}
                            className="flex items-center gap-2 text-gray-600 hover:text-brand-accent transition-colors"
                          >
                            <ChevronRight className="h-4 w-4" />
                            {child.title}
                          </Link>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              )}

              {/* CTA Card */}
              <div className="mt-6 rounded-xl bg-brand-accent p-6 text-white">
                <h3 className="text-lg font-semibold">Randevu Alın</h3>
                <p className="mt-2 text-white/80">
                  Uzman kadromuzla size en iyi hizmeti sunmak için hazırız.
                </p>
                <Link
                  href="/iletisim"
                  className="mt-4 inline-block rounded-lg bg-white px-4 py-2 text-sm font-medium text-brand-accent hover:bg-gray-100 transition-colors"
                >
                  İletişime Geçin
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
