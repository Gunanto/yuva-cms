import { HeroForm } from "@/components/admin/settings/hero-form";
import { HeroGaleriForm } from "@/components/admin/settings/hero-galeri-form";
import { normalisasiGaleriHero } from "@/lib/hero-galeri";
import { db } from "@/lib/db";
import { getSekolahPusat } from "@/lib/theme";

export default async function HeroSettingsPage() {
  const [settings, heroPhotos, sekolahPusat] = await Promise.all([
    db.siteSettings.findFirst(),
    db.heroPhoto.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
    getSekolahPusat(),
  ]);

  const initialData = {
    heroTitle: settings?.heroTitle || "",
    heroHighlightedWord: settings?.heroHighlightedWord || "",
    heroSubtitle: settings?.heroSubtitle || "",
    heroPrimaryBtnText: settings?.heroPrimaryBtnText || "Mulai",
    heroPrimaryBtnLink: settings?.heroPrimaryBtnLink || "/iletisim",
    heroSecondaryBtnText: settings?.heroSecondaryBtnText || "Tentang Kami",
    heroSecondaryBtnLink: settings?.heroSecondaryBtnLink || "/hakkimda",
    heroImage: settings?.heroImage || "",
    heroStatsYears: settings?.heroStatsYears ?? 15,
    heroStatsPatients: settings?.heroStatsPatients ?? 5000,
    heroVisible: settings?.heroVisible ?? true,
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Bagian Hero</h1>
      <HeroForm initialData={initialData} namaSekolahPusat={sekolahPusat.namaSekolah} />
      <div className="mt-6">
        <HeroGaleriForm
          initialPhotos={heroPhotos}
          initialSettings={normalisasiGaleriHero(settings)}
        />
      </div>
    </div>
  );
}
