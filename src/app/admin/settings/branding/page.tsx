import { db } from "@/lib/db";
import { BrandingSettingsForm } from "@/components/admin/settings/branding-form";

export default async function BrandingSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    logo: settings?.logo || "",
    logoDark: settings?.logoDark || "",
    favicon: settings?.favicon || "",
    primaryColor: settings?.primaryColor || "#efdbea",
    secondaryColor: settings?.secondaryColor || "#d4a5c9",
    accentColor: settings?.accentColor || "#c77dba",
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Merek & Tampilan</h1>
      <BrandingSettingsForm initialData={initialData} />
    </div>
  );
}
