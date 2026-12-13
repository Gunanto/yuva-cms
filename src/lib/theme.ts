import { db } from "./db";
import { WorkingHours } from "./validations";
import {
  ambilSekolahPusat,
  type CacheSekolah,
  type SekolahPusat,
} from "./sekolah";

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
    siteName: settings?.siteName || "Situs Saya",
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

/**
 * Nama sekolah + footer panel dari pusat GezyLogin, dengan cache
 * persisten kolom central_* SiteSettings (lihat sekolah.ts untuk
 * pola penyegaran/fallback). Baris settings yang belum ada tidak
 * dibuatkan di sini — membuat baris hanya demi cache akan mengubah
 * nama situs bawaan; tanpa baris, hasil pusat hidup di memori saja
 * sampai admin/seed membuat baris settings.
 */
export async function getSekolahPusat(): Promise<SekolahPusat> {
  return ambilSekolahPusat({
    store: {
      async baca(): Promise<CacheSekolah | null> {
        const settings = await db.siteSettings.findFirst({
          select: {
            centralSchoolName: true,
            centralFooterText: true,
            centralSchoolSyncedAt: true,
          },
        });
        if (!settings?.centralSchoolName || !settings.centralSchoolSyncedAt) {
          return null;
        }
        return {
          namaSekolah: settings.centralSchoolName,
          footerPanel: settings.centralFooterText,
          disinkronkanPada: settings.centralSchoolSyncedAt.getTime(),
        };
      },
      async simpan(cache: CacheSekolah): Promise<void> {
        const settings = await db.siteSettings.findFirst({
          select: { id: true },
        });
        if (!settings) return;
        await db.siteSettings.update({
          where: { id: settings.id },
          data: {
            centralSchoolName: cache.namaSekolah,
            centralFooterText: cache.footerPanel,
            centralSchoolSyncedAt: new Date(cache.disinkronkanPada),
          },
        });
      },
    },
  });
}
