import { db } from "@/lib/db";
import { GeneralSettingsForm } from "@/components/admin/settings/general-form";

export default async function GeneralSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    siteName: settings?.siteName || "Dr. Sunal Dermatoloji",
    siteDescription: settings?.siteDescription || "",
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Genel Ayarlar</h1>
      <GeneralSettingsForm initialData={initialData} />
    </div>
  );
}
