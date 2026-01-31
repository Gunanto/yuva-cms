import { z } from "zod";

// SEO fields schema (reusable)
const seoFields = {
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
  ogImage: z.string().optional(),
};

export const postSchema = z.object({
  title: z.string().min(1, "Başlık gerekli"),
  slug: z.string().min(1, "URL slug gerekli"),
  content: z.string().min(1, "İçerik gerekli"),
  excerpt: z.string().optional(),
  coverImage: z.string().optional(),
  published: z.boolean().default(false),
  // SEO
  ...seoFields,
});

export const serviceSchema = z.object({
  title: z.string().min(1, "Başlık gerekli"),
  slug: z.string().min(1, "URL slug gerekli"),
  description: z.string().min(1, "Açıklama gerekli"),
  content: z.string().min(1, "İçerik gerekli"),
  icon: z.string().optional(),
  coverImage: z.string().optional(),
  order: z.number().default(0),
  published: z.boolean().default(true),
  showInNav: z.boolean().default(true),
  parentId: z.string().nullable().optional(),
  // SEO
  ...seoFields,
});

export const settingsSchema = z.object({
  siteName: z.string().min(1, "Site adı gerekli"),
  siteDescription: z.string().optional(),
  contactEmail: z.string().email("Geçerli e-posta giriniz").optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  // Branding
  logo: z.string().optional(),
  logoDark: z.string().optional(),
  favicon: z.string().optional(),
  primaryColor: z.string().default("#efdbea"),
  secondaryColor: z.string().default("#d4a5c9"),
  accentColor: z.string().default("#c77dba"),
});

export type PostFormData = z.infer<typeof postSchema>;
export type ServiceFormData = z.infer<typeof serviceSchema>;
export type SettingsFormData = z.infer<typeof settingsSchema>;
