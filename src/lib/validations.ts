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
  published: z.boolean(),
  // SEO
  ...seoFields,
});

export const pageSchema = z.object({
  title: z.string().min(1, "Başlık gerekli"),
  slug: z.string().min(1, "URL slug gerekli"),
  description: z.string().min(1, "Açıklama gerekli"),
  content: z.string().min(1, "İçerik gerekli"),
  icon: z.string().optional(),
  coverImage: z.string().optional(),
  order: z.number(),
  published: z.boolean(),
  showInNav: z.boolean(),
  parentId: z.string().nullable().optional(),
  // SEO
  ...seoFields,
});

// Settings schemas - split into sections
export const generalSettingsSchema = z.object({
  siteName: z.string().min(1, "Site adı gerekli"),
  siteDescription: z.string().optional(),
});

export const brandingSettingsSchema = z.object({
  logo: z.string().optional(),
  logoDark: z.string().optional(),
  favicon: z.string().optional(),
  primaryColor: z.string(),
  secondaryColor: z.string(),
  accentColor: z.string(),
});

// Working hours for a single day
const workingHourSchema = z.object({
  open: z.string(),
  close: z.string(),
  closed: z.boolean(),
});

export const contactSettingsSchema = z.object({
  contactEmail: z.string().email("Geçerli e-posta giriniz").optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  contactPhone2: z.string().optional(),
  whatsapp: z.string().optional(),
  address: z.string().optional(),
  mapUrl: z.string().optional(),
  workingHours: z.object({
    monday: workingHourSchema,
    tuesday: workingHourSchema,
    wednesday: workingHourSchema,
    thursday: workingHourSchema,
    friday: workingHourSchema,
    saturday: workingHourSchema,
    sunday: workingHourSchema,
  }).optional(),
});

export const socialSettingsSchema = z.object({
  facebook: z.string().optional(),
  instagram: z.string().optional(),
  twitter: z.string().optional(),
  youtube: z.string().optional(),
  linkedin: z.string().optional(),
  tiktok: z.string().optional(),
});

// Hero Section schema
export const heroSettingsSchema = z.object({
  heroTitle: z.string().optional(),
  heroHighlightedWord: z.string().optional(),
  heroSubtitle: z.string().optional(),
  heroPrimaryBtnText: z.string().optional(),
  heroPrimaryBtnLink: z.string().optional(),
  heroSecondaryBtnText: z.string().optional(),
  heroSecondaryBtnLink: z.string().optional(),
  heroImage: z.string().optional(),
  heroStatsYears: z.number().min(0).optional(),
  heroStatsPatients: z.number().min(0).optional(),
  heroVisible: z.boolean(),
});

// Homepage Sections schema
export const homepageSectionsSchema = z.object({
  // Pages Section
  pagesTitle: z.string().optional(),
  pagesSubtitle: z.string().optional(),
  pagesLimit: z.number().min(1).max(12),
  pagesReadMoreText: z.string().optional(),
  pagesVisible: z.boolean(),
  // Blog Section
  blogTitle: z.string().optional(),
  blogSubtitle: z.string().optional(),
  blogLimit: z.number().min(1).max(12),
  blogViewAllText: z.string().optional(),
  blogVisible: z.boolean(),
  // FAQ Section
  faqTitle: z.string().optional(),
  faqSubtitle: z.string().optional(),
  faqVisible: z.boolean(),
  // CTA Section
  ctaTitle: z.string().optional(),
  ctaSubtitle: z.string().optional(),
  ctaBtnText: z.string().optional(),
  ctaBtnLink: z.string().optional(),
  ctaVisible: z.boolean(),
});

// About Section schema
export const aboutSettingsSchema = z.object({
  aboutTitle: z.string().optional(),
  aboutContent: z.string().optional(),
  aboutImage: z.string().optional(),
  aboutBtnText: z.string().optional(),
  aboutBtnLink: z.string().optional(),
  aboutImagePosition: z.enum(["left", "right"]).optional(),
  aboutVisible: z.boolean(),
});

// FAQ schema
export const faqSchema = z.object({
  question: z.string().min(1, "Soru gerekli"),
  answer: z.string().min(1, "Cevap gerekli"),
  order: z.number(),
  published: z.boolean(),
});

// FAQ reorder schema
export const faqReorderSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    order: z.number(),
  })),
});

// Combined settings schema (for API)
export const settingsSchema = z.object({
  ...generalSettingsSchema.shape,
  ...brandingSettingsSchema.shape,
  ...contactSettingsSchema.shape,
  ...socialSettingsSchema.shape,
  ...heroSettingsSchema.shape,
  ...aboutSettingsSchema.shape,
  ...homepageSectionsSchema.shape,
});

// NavItem schemas
export const navItemTypeEnum = z.enum(["INTERNAL", "EXTERNAL", "PAGE"]);

export const navItemSchema = z.object({
  title: z.string().min(1, "Başlık gerekli"),
  href: z.string().nullable().optional(),
  type: navItemTypeEnum,
  order: z.number().default(0),
  isProtected: z.boolean().default(false),
  openInNewTab: z.boolean().default(false),
  pageId: z.string().nullable().optional(),
});

export const navItemReorderSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    order: z.number(),
  })),
});

export type PostFormData = z.infer<typeof postSchema>;
export type PageFormData = z.infer<typeof pageSchema>;
export type GeneralSettingsFormData = z.infer<typeof generalSettingsSchema>;
export type BrandingSettingsFormData = z.infer<typeof brandingSettingsSchema>;
export type ContactSettingsFormData = z.infer<typeof contactSettingsSchema>;
export type SocialSettingsFormData = z.infer<typeof socialSettingsSchema>;
export type HeroSettingsFormData = z.infer<typeof heroSettingsSchema>;
export type HomepageSectionsFormData = z.infer<typeof homepageSectionsSchema>;
export type AboutSettingsFormData = z.infer<typeof aboutSettingsSchema>;
export type FAQFormData = z.infer<typeof faqSchema>;
export type SettingsFormData = z.infer<typeof settingsSchema>;
export type NavItemFormData = z.infer<typeof navItemSchema>;
export type NavItemType = z.infer<typeof navItemTypeEnum>;

export type WorkingHours = z.infer<typeof contactSettingsSchema>["workingHours"];

// User schemas
export const roleEnum = z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

export const userSchema = z.object({
  email: z.string().email("Geçerli e-posta adresi giriniz"),
  name: z.string().min(1, "İsim gerekli"),
  role: roleEnum,
  password: z.string().min(6, "Şifre en az 6 karakter olmalı").optional(),
});

export const userCreateSchema = userSchema.extend({
  password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
});

export const userUpdateSchema = userSchema.partial().extend({
  email: z.string().email("Geçerli e-posta adresi giriniz").optional(),
});

export type UserFormData = z.infer<typeof userSchema>;
export type UserCreateFormData = z.infer<typeof userCreateSchema>;
export type UserUpdateFormData = z.infer<typeof userUpdateSchema>;
export type Role = z.infer<typeof roleEnum>;
