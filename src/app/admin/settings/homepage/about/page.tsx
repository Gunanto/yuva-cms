import { AboutForm } from "@/components/admin/settings/about-form";
import { db } from "@/lib/db";

export default async function AboutSettingsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    aboutTitle: settings?.aboutTitle || "Tentang Kami",
    aboutContent: settings?.aboutContent || "",
    aboutImage: settings?.aboutImage || "",
    aboutBtnText: settings?.aboutBtnText || "",
    aboutBtnLink: settings?.aboutBtnLink || "",
    aboutImagePosition:
      (settings?.aboutImagePosition as "left" | "right") || "right",
    aboutVisible: settings?.aboutVisible ?? true,
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Bagian Tentang Kami</h1>
      <AboutForm initialData={initialData} />
    </div>
  );
}
