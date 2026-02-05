import { db } from "@/lib/db";
import { MetadataRoute } from "next";

// Base URL - should be set in environment variable for production
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://drseldaunal.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Fetch all published content in parallel
  const [posts, pages, settings] = await Promise.all([
    // Published blog posts
    db.post.findMany({
      where: {
        published: true,
        deletedAt: null,
      },
      select: {
        slug: true,
        updatedAt: true,
        publishedAt: true,
      },
      orderBy: {
        publishedAt: "desc",
      },
    }),
    // Published pages (services) - both parent and child
    db.page.findMany({
      where: {
        published: true,
        deletedAt: null,
      },
      select: {
        slug: true,
        updatedAt: true,
        parentId: true,
        parent: {
          select: {
            slug: true,
          },
        },
      },
      orderBy: {
        order: "asc",
      },
    }),
    // Site settings for last modified date
    db.siteSettings.findFirst(),
  ]);

  const lastModified = settings?.id ? new Date() : new Date();

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/hakkimda`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: posts[0]?.publishedAt || lastModified,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/iletisim`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  // Blog posts
  const blogPosts: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // Pages/Services - handle parent and child pages
  const servicePages: MetadataRoute.Sitemap = pages.map((page) => {
    // If page has a parent, use parent/child URL structure
    const url =
      page.parentId && page.parent
        ? `${BASE_URL}/${page.parent.slug}/${page.slug}`
        : `${BASE_URL}/${page.slug}`;

    return {
      url,
      lastModified: page.updatedAt,
      changeFrequency: "weekly" as const,
      priority: page.parentId ? 0.7 : 0.8, // Parent pages have higher priority
    };
  });

  return [...staticPages, ...servicePages, ...blogPosts];
}
