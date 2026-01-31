import Link from "next/link";
import { db } from "@/lib/db";

export default async function HomePage() {
  const [services, posts] = await Promise.all([
    db.service.findMany({
      where: { published: true, parentId: null },
      orderBy: { order: "asc" },
      take: 6,
    }),
    db.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-primary to-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
              Uzman <span className="text-brand-accent">Dermatoloji</span> Hizmetleri
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
              Cilt sağlığınız için profesyonel bakım ve tedavi hizmetleri sunuyoruz.
              Modern teknoloji ve uzman kadromuzla yanınızdayız.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                href="/iletisim"
                className="rounded-lg bg-brand-accent px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-brand-secondary transition-colors"
              >
                Randevu Al
              </Link>
              <Link
                href="/hakkimizda"
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
              >
                Hakkımızda
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      {services.length > 0 && (
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900">Hizmetlerimiz</h2>
              <p className="mt-4 text-lg text-gray-600">
                Geniş yelpazede dermatoloji hizmetleri sunuyoruz
              </p>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href={`/${service.slug}`}
                  className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-brand-secondary transition-all"
                >
                  <h3 className="text-xl font-semibold text-gray-900 group-hover:text-brand-accent">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-gray-600 line-clamp-3">
                    {service.description}
                  </p>
                  <span className="mt-4 inline-flex items-center text-sm font-medium text-brand-accent">
                    Detaylı Bilgi →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog Section */}
      {posts.length > 0 && (
        <section className="bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900">Blog</h2>
              <p className="mt-4 text-lg text-gray-600">
                Cilt sağlığı hakkında faydalı bilgiler
              </p>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-all"
                >
                  {post.coverImage && (
                    <div className="aspect-video bg-gray-100">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-brand-accent">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-2 text-gray-600 line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link
                href="/blog"
                className="inline-flex items-center text-base font-medium text-brand-accent hover:text-brand-secondary"
              >
                Tüm Yazıları Gör →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-brand-accent px-6 py-16 text-center sm:px-12">
            <h2 className="text-3xl font-bold text-white">
              Randevu Almak İster misiniz?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-white/80">
              Uzman kadromuzla size en iyi hizmeti sunmak için hazırız.
            </p>
            <Link
              href="/iletisim"
              className="mt-8 inline-flex items-center rounded-lg bg-white px-6 py-3 text-base font-medium text-brand-accent shadow-sm hover:bg-gray-50 transition-colors"
            >
              İletişime Geçin
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
