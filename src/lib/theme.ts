import { db } from "./db";
import { WorkingHours } from "./validations";

export interface ThemeSettings {
  siteName: string;
  siteDescription: string | null;
  logo: string | null;
  logoDark: string | null;
  favicon: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  contactEmail: string | null;
  contactPhone: string | null;
  contactPhone2: string | null;
  whatsapp: string | null;
  address: string | null;
  mapUrl: string | null;
  workingHours: WorkingHours | null;
  // Social media
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  youtube: string | null;
  linkedin: string | null;
  tiktok: string | null;
}

export async function getThemeSettings(): Promise<ThemeSettings> {
  const settings = await db.siteSettings.findFirst();

  return {
    siteName: settings?.siteName || "Dr. Sunal Dermatoloji",
    siteDescription: settings?.siteDescription || null,
    logo: settings?.logo || null,
    logoDark: settings?.logoDark || null,
    favicon: settings?.favicon || null,
    primaryColor: settings?.primaryColor || "#efdbea",
    secondaryColor: settings?.secondaryColor || "#d4a5c9",
    accentColor: settings?.accentColor || "#c77dba",
    contactEmail: settings?.contactEmail || null,
    contactPhone: settings?.contactPhone || null,
    contactPhone2: settings?.contactPhone2 || null,
    whatsapp: settings?.whatsapp || null,
    address: settings?.address || null,
    mapUrl: settings?.mapUrl || null,
    workingHours: (settings?.workingHours as WorkingHours) || null,
    // Social media
    facebook: settings?.facebook || null,
    instagram: settings?.instagram || null,
    twitter: settings?.twitter || null,
    youtube: settings?.youtube || null,
    linkedin: settings?.linkedin || null,
    tiktok: settings?.tiktok || null,
  };
}

// Generate CSS variables string
export function generateThemeCSS(settings: ThemeSettings): string {
  return `
    :root {
      --color-primary: ${settings.primaryColor};
      --color-secondary: ${settings.secondaryColor};
      --color-accent: ${settings.accentColor};
    }
  `;
}
