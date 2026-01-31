import { db } from "./db";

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
  address: string | null;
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
    address: settings?.address || null,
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
