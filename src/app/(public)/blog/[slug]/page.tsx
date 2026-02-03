import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { ChevronRight, Calendar, User } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const post = await db.post.findFirst({
    where: { slug, published: true, deletedAt: null },
  });

  if (!post) {
    return { title: "Yazı Bulunamadı" };
  }

  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt || undefined,
    keywords: post.metaKeywords || undefined,
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt || undefined,
      images: post.ogImage || post.coverImage ? [post.ogImage || post.coverImage!] : undefined,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;

  const post = await db.post.findFirst({
    where: { slug, published: true, deletedAt: null },
    include: {
      author: {
        select: { name: true },
      },
    },
  });

  if (!post) {
    notFound();
  }

  // Get related posts
  const relatedPosts = await db.post.findMany({
    where: {
      published: true,
      deletedAt: null,
      id: { not: post.id },
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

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
            <Link href="/blog" className="hover:text-brand-accent">
              Blog
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-gray-900 font-medium line-clamp-1">
              {post.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Article */}
      <article className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            {/* Header */}
            <header className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900">{post.title}</h1>
              <div className="mt-4 flex items-center gap-4 text-gray-600">
                {post.publishedAt && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <time>{formatDate(post.publishedAt)}</time>
                  </div>
                )}
                {post.author.name && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>{post.author.name}</span>
                  </div>
                )}
              </div>
            </header>

            {/* Cover Image */}
            {post.coverImage && (
              <div className="mb-8 overflow-hidden rounded-xl">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full object-cover aspect-video"
                />
              </div>
            )}

            {/* Content */}
            <div
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Share & Tags */}
            <div className="mt-12 border-t border-gray-200 pt-8">
              <div className="flex items-center justify-between">
                <div>
                  <Link
                    href="/blog"
                    className="text-brand-accent hover:text-brand-secondary font-medium"
                  >
                    ← Tüm Yazılara Dön
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="bg-gray-50 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Diğer Yazılar
            </h2>
            <div className="grid gap-8 md:grid-cols-3">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.id}
                  href={`/blog/${relatedPost.slug}`}
                  className="group overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-all"
                >
                  {relatedPost.coverImage && (
                    <div className="aspect-video overflow-hidden bg-gray-100">
                      <img
                        src={relatedPost.coverImage}
                        alt={relatedPost.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 group-hover:text-brand-accent transition-colors">
                      {relatedPost.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
