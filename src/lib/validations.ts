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

export const serviceSchema = z.object({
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

// Combined settings schema (for API)
export const settingsSchema = z.object({
  ...generalSettingsSchema.shape,
  ...brandingSettingsSchema.shape,
  ...contactSettingsSchema.shape,
  ...socialSettingsSchema.shape,
});

export type PostFormData = z.infer<typeof postSchema>;
export type ServiceFormData = z.infer<typeof serviceSchema>;
export type GeneralSettingsFormData = z.infer<typeof generalSettingsSchema>;
export type BrandingSettingsFormData = z.infer<typeof brandingSettingsSchema>;
export type ContactSettingsFormData = z.infer<typeof contactSettingsSchema>;
export type SocialSettingsFormData = z.infer<typeof socialSettingsSchema>;
export type SettingsFormData = z.infer<typeof settingsSchema>;

export type WorkingHours = z.infer<typeof contactSettingsSchema>["workingHours"];
