import { db } from "@/lib/db";
import { AboutForm } from "@/components/admin/settings/about-form";

export default async function AboutSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    aboutTitle: settings?.aboutTitle || "Hakkımızda",
    aboutContent: settings?.aboutContent || "",
    aboutImage: settings?.aboutImage || "",
    aboutBtnText: settings?.aboutBtnText || "",
    aboutBtnLink: settings?.aboutBtnLink || "",
    aboutImagePosition: (settings?.aboutImagePosition as "left" | "right") || "right",
    aboutVisible: settings?.aboutVisible ?? true,
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Hakkımızda Bölümü</h1>
      <AboutForm initialData={initialData} />
    </div>
  );
}
