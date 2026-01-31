export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  coverImage?: string | null;
  published: boolean;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
}

export interface Service {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  icon?: string | null;
  coverImage?: string | null;
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  siteDescription?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
  socialLinks?: Record<string, string> | null;
}
