import { db } from "@/lib/db";
import { HomepageSectionsForm } from "@/components/admin/settings/homepage-sections-form";

export default async function HomepageSectionsPage() {
  const settings = await db.siteSettings.findFirst();

  const initialData = {
    // Pages Section
    pagesTitle: settings?.pagesTitle || "Layanan Kami",
    pagesSubtitle: settings?.pagesSubtitle || "",
    pagesLimit: settings?.pagesLimit ?? 6,
    pagesReadMoreText: settings?.pagesReadMoreText || "Selengkapnya",
    pagesVisible: settings?.pagesVisible ?? true,
    // Blog Section
    blogTitle: settings?.blogTitle || "Blog",
    blogSubtitle: settings?.blogSubtitle || "",
    blogLimit: settings?.blogLimit ?? 3,
    blogViewAllText: settings?.blogViewAllText || "Lihat Semua Artikel",
    blogVisible: settings?.blogVisible ?? true,
    // FAQ Section
    faqTitle: settings?.faqTitle || "Pertanyaan yang Sering Diajukan",
    faqSubtitle: settings?.faqSubtitle || "",
    faqVisible: settings?.faqVisible ?? true,
    // CTA Section
    ctaTitle: settings?.ctaTitle || "",
    ctaSubtitle: settings?.ctaSubtitle || "",
    ctaBtnText: settings?.ctaBtnText || "Hubungi Kami",
    ctaBtnLink: settings?.ctaBtnLink || "/iletisim",
    ctaVisible: settings?.ctaVisible ?? true,
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Pengaturan Bagian</h1>
      <HomepageSectionsForm initialData={initialData} />
    </div>
  );
}
