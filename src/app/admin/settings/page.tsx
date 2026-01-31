import { db } from "@/lib/db";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function SettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = settings
    ? {
        siteName: settings.siteName,
        siteDescription: settings.siteDescription || "",
        contactEmail: settings.contactEmail || "",
        contactPhone: settings.contactPhone || "",
        address: settings.address || "",
        logo: settings.logo || "",
        logoDark: settings.logoDark || "",
        favicon: settings.favicon || "",
        primaryColor: settings.primaryColor || "#efdbea",
        secondaryColor: settings.secondaryColor || "#d4a5c9",
        accentColor: settings.accentColor || "#c77dba",
      }
    : undefined;

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Site Ayarları</h1>
      <SettingsForm initialData={initialData} />
    </div>
  );
}
