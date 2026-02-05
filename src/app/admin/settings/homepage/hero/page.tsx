import { HeroForm } from "@/components/admin/settings/hero-form";
import { db } from "@/lib/db";

export default async function HeroSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    heroTitle: settings?.heroTitle || "Web Sitemize Hoş Geldiniz",
    heroHighlightedWord: settings?.heroHighlightedWord || "Hoş Geldiniz",
    heroSubtitle: settings?.heroSubtitle || "",
    heroPrimaryBtnText: settings?.heroPrimaryBtnText || "Başlayın",
    heroPrimaryBtnLink: settings?.heroPrimaryBtnLink || "/iletisim",
    heroSecondaryBtnText: settings?.heroSecondaryBtnText || "Hakkımda",
    heroSecondaryBtnLink: settings?.heroSecondaryBtnLink || "/hakkimda",
    heroImage: settings?.heroImage || "",
    heroStatsYears: settings?.heroStatsYears ?? 15,
    heroStatsPatients: settings?.heroStatsPatients ?? 5000,
    heroVisible: settings?.heroVisible ?? true,
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Hero Bölümü</h1>
      <HeroForm initialData={initialData} />
    </div>
  );
}
