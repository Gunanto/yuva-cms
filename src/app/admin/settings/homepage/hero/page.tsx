import { db } from "@/lib/db";
import { HeroForm } from "@/components/admin/settings/hero-form";

export default async function HeroSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    heroTitle: settings?.heroTitle || "Welcome to Our Website",
    heroHighlightedWord: settings?.heroHighlightedWord || "Website",
    heroSubtitle: settings?.heroSubtitle || "",
    heroPrimaryBtnText: settings?.heroPrimaryBtnText || "Get Started",
    heroPrimaryBtnLink: settings?.heroPrimaryBtnLink || "/contact",
    heroSecondaryBtnText: settings?.heroSecondaryBtnText || "About Us",
    heroSecondaryBtnLink: settings?.heroSecondaryBtnLink || "/about",
    heroVisible: settings?.heroVisible ?? true,
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Hero Bölümü</h1>
      <HeroForm initialData={initialData} />
    </div>
  );
}
