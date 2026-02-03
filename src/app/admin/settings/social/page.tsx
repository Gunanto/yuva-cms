import { db } from "@/lib/db";
import { SocialSettingsForm } from "@/components/admin/settings/social-form";

export default async function SocialSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    facebook: settings?.facebook || "",
    instagram: settings?.instagram || "",
    twitter: settings?.twitter || "",
    youtube: settings?.youtube || "",
    linkedin: settings?.linkedin || "",
    tiktok: settings?.tiktok || "",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sosyal Medya</h1>
        <p className="mt-1 text-sm text-gray-500">
          Sosyal medya hesaplarınızı bağlayın ve yönetin
        </p>
      </div>

      <SocialSettingsForm initialData={initialData} />
    </div>
  );
}
