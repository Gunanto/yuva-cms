import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { ChevronRight } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string; childSlug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, childSlug } = await params;

  const parent = await db.service.findUnique({
    where: { slug, published: true },
  });

  if (!parent) {
    return { title: "Sayfa Bulunamadı" };
  }

  const service = await db.service.findFirst({
    where: {
      slug: childSlug,
      parentId: parent.id,
      published: true,
    },
  });

  if (!service) {
    return { title: "Sayfa Bulunamadı" };
  }

  return {
    title: service.metaTitle || service.title,
    description: service.metaDescription || service.description,
    keywords: service.metaKeywords || undefined,
    openGraph: {
      title: service.metaTitle || service.title,
      description: service.metaDescription || service.description,
      images: service.ogImage ? [service.ogImage] : undefined,
    },
  };
}

export default async function ChildServicePage({ params }: PageProps) {
  const { slug, childSlug } = await params;

  // First find the parent
  const parent = await db.service.findUnique({
    where: { slug, published: true },
    include: {
      children: {
        where: { published: true },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!parent) {
    notFound();
  }

  // Then find the child service
  const service = await db.service.findFirst({
    where: {
      slug: childSlug,
      parentId: parent.id,
      published: true,
    },
  });

  if (!service) {
    notFound();
  }

  // Get siblings (other children of the same parent)
  const siblings = parent.children.filter((child) => child.id !== service.id);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-brand-accent">
              Ana Sayfa
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/${parent.slug}`} className="hover:text-brand-accent">
              {parent.title}
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-gray-900 font-medium">{service.title}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-primary to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-brand-accent mb-2">
              {parent.title}
            </p>
            <h1 className="text-4xl font-bold text-gray-900">{service.title}</h1>
            <p className="mt-4 text-lg text-gray-600">{service.description}</p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {service.coverImage && (
                <img
                  src={service.coverImage}
                  alt={service.title}
                  className="w-full rounded-xl mb-8 object-cover aspect-video"
                />
              )}
              <div
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: service.content }}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Parent & Siblings Navigation */}
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  {parent.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  <li>
                    <Link
                      href={`/${parent.slug}`}
                      className="flex items-center gap-2 text-gray-600 hover:text-brand-accent transition-colors"
                    >
                      <ChevronRight className="h-4 w-4" />
                      Genel Bilgi
                    </Link>
                  </li>
                  {parent.children.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={`/${parent.slug}/${child.slug}`}
                        className={`flex items-center gap-2 transition-colors ${
                          child.id === service.id
                            ? "text-brand-accent font-medium"
                            : "text-gray-600 hover:text-brand-accent"
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                        {child.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Card */}
              <div className="mt-6 rounded-xl bg-brand-accent p-6 text-white">
                <h3 className="text-lg font-semibold">Randevu Alın</h3>
                <p className="mt-2 text-white/80">
                  Bu tedavi hakkında daha fazla bilgi almak için bizimle iletişime geçin.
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
  );
}
