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
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Sosyal Medya</h1>
      <SocialSettingsForm initialData={initialData} />
    </div>
  );
}
