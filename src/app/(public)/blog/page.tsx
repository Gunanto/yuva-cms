import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  description: "Cilt sağlığı ve dermatoloji hakkında faydalı bilgiler.",
};

export default async function BlogPage() {
  const posts = await db.post.findMany({
    where: { published: true, deletedAt: null },
    orderBy: { publishedAt: "desc" },
    include: {
      author: {
        select: { name: true },
      },
    },
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-primary to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900">Blog</h1>
            <p className="mt-4 text-lg text-gray-600">
              Cilt sağlığı ve dermatoloji hakkında faydalı bilgiler
            </p>
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Henüz blog yazısı bulunmuyor.</p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all"
                >
                  {post.coverImage ? (
                    <Link href={`/blog/${post.slug}`}>
                      <div className="aspect-video overflow-hidden bg-gray-100 relative">
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </Link>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-brand-primary to-brand-secondary" />
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      {post.publishedAt && (
                        <time>{formatDate(post.publishedAt)}</time>
                      )}
                      {post.author.name && (
                        <>
                          <span>•</span>
                          <span>{post.author.name}</span>
                        </>
                      )}
                    </div>
                    <Link href={`/blog/${post.slug}`}>
                      <h2 className="text-xl font-semibold text-gray-900 group-hover:text-brand-accent transition-colors">
                        {post.title}
                      </h2>
                    </Link>
                    {post.excerpt && (
                      <p className="mt-3 text-gray-600 line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                    <Link
                      href={`/blog/${post.slug}`}
                      className="mt-4 inline-flex items-center text-sm font-medium text-brand-accent hover:text-brand-secondary"
                    >
                      Devamını Oku →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
