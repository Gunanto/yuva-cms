import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { ChevronRight } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const service = await db.service.findUnique({
    where: { slug, published: true },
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

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;

  const service = await db.service.findUnique({
    where: { slug, published: true },
    include: {
      children: {
        where: { published: true },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!service) {
    notFound();
  }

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
            <span className="text-gray-900 font-medium">{service.title}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-primary to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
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
              <div
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: service.content }}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Child Pages */}
              {service.children.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Alt Sayfalar
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {service.children.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={`/${service.slug}/${child.slug}`}
                          className="flex items-center gap-2 text-gray-600 hover:text-brand-accent transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" />
                          {child.title}
                        </Link>
                      </li>
                    ))}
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
  );
}
