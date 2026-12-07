import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Calendar, ChevronRight, User } from "lucide-react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const post = await db.post.findFirst({
    where: { slug, published: true, deletedAt: null },
  });

  if (!post) {
    return { title: "Artikel Tidak Ditemukan" };
  }

  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt || undefined;
  const image = post.ogImage || post.coverImage;

  return {
    title,
    description,
    keywords: post.metaKeywords || undefined,
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/blog/${slug}`,
      images: image ? [image] : undefined,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt?.toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
    alternates: {
      canonical: `${BASE_URL}/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;

  const [post, settings] = await Promise.all([
    db.post.findFirst({
      where: { slug, published: true, deletedAt: null },
      include: {
        author: {
          select: { name: true },
        },
      },
    }),
    db.siteSettings.findFirst(),
  ]);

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

  const publisherName = settings?.siteName || "Situs Saya";
  const postUrl = `${BASE_URL}/blog/${slug}`;

  return (
    <>
      {/* JSON-LD Structured Data */}
      <ArticleJsonLd
        title={post.title}
        description={post.metaDescription || post.excerpt || undefined}
        url={postUrl}
        image={post.ogImage || post.coverImage || undefined}
        datePublished={post.publishedAt?.toISOString()}
        dateModified={post.updatedAt?.toISOString()}
        authorName={post.author.name || undefined}
        publisherName={publisherName}
        publisherLogo={settings?.logo || undefined}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Beranda", url: BASE_URL },
          { name: "Blog", url: `${BASE_URL}/blog` },
          { name: post.title, url: postUrl },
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
                <h1 className="text-4xl font-bold text-gray-900">
                  {post.title}
                </h1>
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
                <div className="mb-8 overflow-hidden rounded-xl relative aspect-video">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 768px"
                    priority
                    className="object-cover"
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
                      ← Kembali ke Semua Artikel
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
                Artikel Lainnya
              </h2>
              <div className="grid gap-8 md:grid-cols-3">
                {relatedPosts.map((relatedPost) => (
                  <Link
                    key={relatedPost.id}
                    href={`/blog/${relatedPost.slug}`}
                    className="group overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-all"
                  >
                    {relatedPost.coverImage && (
                      <div className="aspect-video overflow-hidden bg-gray-100 relative">
                        <Image
                          src={relatedPost.coverImage}
                          alt={relatedPost.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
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
    </>
  );
}
