import { db } from "@/lib/db";
import { GeneralSettingsForm } from "@/components/admin/settings/general-form";

export default async function GeneralSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    siteName: settings?.siteName || "Web Sitem",
    siteDescription: settings?.siteDescription || "",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Genel Ayarlar</h1>
        <p className="mt-1 text-sm text-gray-500">
          Sitenizin temel bilgilerini yapılandırın
        </p>
      </div>

      <GeneralSettingsForm initialData={initialData} />
    </div>
  );
}
