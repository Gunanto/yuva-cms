import { AboutSection } from "@/components/public/home/about-section";
import { FAQSection } from "@/components/public/home/faq-section";
import { HeroSection } from "@/components/public/home/hero-section";
import {
  FAQJsonLd,
  LocalBusinessJsonLd,
  OrganizationJsonLd,
} from "@/components/seo/json-ld";
import { DynamicIcon } from "@/components/ui";
import { db } from "@/lib/db";
import { normalisasiGaleriHero } from "@/lib/hero-galeri";
import { judulHero } from "@/lib/hero-judul";
import { getSekolahPusat } from "@/lib/theme";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await db.siteSettings.findFirst();

  const siteName = settings?.siteName || "Situs Saya";
  const siteDescription =
    settings?.siteDescription ||
    "Website resmi sekolah untuk murid, orang tua, dan masyarakat.";

  return {
    title: { absolute: siteName },
    description: siteDescription,
    openGraph: {
      title: siteName,
      description: siteDescription,
      url: BASE_URL,
      siteName: siteName,
      type: "website",
      locale: "id_ID",
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description: siteDescription,
    },
    alternates: {
      canonical: BASE_URL,
    },
  };
}

export default async function HomePage() {
  const [settings, pages, posts, faqs] = await Promise.all([
    db.siteSettings.findFirst(),
    db.page.findMany({
      where: { published: true, parentId: null, deletedAt: null },
      orderBy: { order: "asc" },
    }),
    db.post.findMany({
      where: { published: true, deletedAt: null },
      orderBy: { publishedAt: "desc" },
    }),
    db.fAQ.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    }),
  ]);
  const heroPhotos = await db.heroPhoto.findMany({
    where: { active: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
  const galeriHero = normalisasiGaleriHero(settings);

  // Judul hero: terisi di panel = pilihan lokal menang; kosong =
  // mengikuti nama sekolah pusat GezyLogin (lihat hero-judul.ts).
  const sekolahPusat = await getSekolahPusat();
  const heroJudul = judulHero(
    settings?.heroTitle,
    settings?.heroHighlightedWord,
    sekolahPusat.namaSekolah,
  );
  const heroTitle = heroJudul.judul;
  const heroHighlightedWord = heroJudul.disorot;
  const heroSubtitle =
    settings?.heroSubtitle ||
    "Profil, berita, dan informasi sekolah untuk murid, orang tua, dan masyarakat.";
  const heroPrimaryBtnText = settings?.heroPrimaryBtnText || "Mulai";
  const heroPrimaryBtnLink = settings?.heroPrimaryBtnLink || "/kontak";
  const heroSecondaryBtnText = settings?.heroSecondaryBtnText || "Tentang Kami";
  const heroSecondaryBtnLink = settings?.heroSecondaryBtnLink || "/tentang";
  const heroImage = settings?.heroImage || undefined;
  const heroStatsYears = settings?.heroStatsYears ?? 15;
  const heroStatsPatients = settings?.heroStatsPatients ?? 5000;
  const heroVisible = settings?.heroVisible ?? true;

  // Pages section settings with defaults
  const pagesTitle = settings?.pagesTitle || "Layanan Kami";
  const pagesSubtitle =
    settings?.pagesSubtitle || "Jelajahi beragam layanan kami";
  const pagesLimit = settings?.pagesLimit ?? 6;
  const pagesReadMoreText = settings?.pagesReadMoreText || "Info Selengkapnya";
  const pagesVisible = settings?.pagesVisible ?? true;

  // Blog settings with defaults
  const blogTitle = settings?.blogTitle || "Blog";
  const blogSubtitle = settings?.blogSubtitle || "Berita dan wawasan terbaru";
  const blogLimit = settings?.blogLimit ?? 3;
  const blogViewAllText = settings?.blogViewAllText || "Lihat Semua Artikel";
  const blogVisible = settings?.blogVisible ?? true;

  // About settings with defaults
  const aboutTitle = settings?.aboutTitle || "Tentang Kami";
  const aboutContent = settings?.aboutContent || "";
  const aboutImage = settings?.aboutImage || null;
  const aboutBtnText = settings?.aboutBtnText || null;
  const aboutBtnLink = settings?.aboutBtnLink || null;
  const aboutImagePosition =
    (settings?.aboutImagePosition as "left" | "right") || "right";
  const aboutVisible = settings?.aboutVisible ?? true;

  // FAQ settings with defaults
  const faqTitle = settings?.faqTitle || "Pertanyaan yang Sering Diajukan";
  const faqSubtitle = settings?.faqSubtitle || null;
  const faqVisible = settings?.faqVisible ?? true;

  // CTA settings with defaults
  const ctaTitle = settings?.ctaTitle || "Siap untuk Memulai?";
  const ctaSubtitle =
    settings?.ctaSubtitle ||
    "Tim ahli kami siap membantu Anda mencapai tujuan.";
  const ctaBtnText = settings?.ctaBtnText || "Hubungi Kami";
  const ctaBtnLink = settings?.ctaBtnLink || "/kontak";
  const ctaVisible = settings?.ctaVisible ?? true;

  // Apply limits
  const displayedPages = pages.slice(0, pagesLimit);
  const displayedPosts = posts.slice(0, blogLimit);
  const displayedFaqs = faqs;

  // Prepare data for JSON-LD
  const siteName = settings?.siteName || "Situs Saya";
  const siteDescription =
    settings?.siteDescription ||
    "Website resmi sekolah untuk murid, orang tua, dan masyarakat.";

  // Collect social links for schema
  const socialLinks = [
    settings?.facebook,
    settings?.instagram,
    settings?.twitter,
    settings?.youtube,
    settings?.linkedin,
    settings?.tiktok,
  ].filter(Boolean) as string[];

  return (
    <>
      {/* JSON-LD Structured Data */}
      <OrganizationJsonLd
        name={siteName}
        description={siteDescription}
        url={BASE_URL}
        logo={settings?.logo || undefined}
        telephone={settings?.contactPhone || undefined}
        email={settings?.contactEmail || undefined}
        address={settings?.address || undefined}
        socialLinks={socialLinks}
      />
      <LocalBusinessJsonLd
        name={siteName}
        description={siteDescription}
        url={BASE_URL}
        telephone={settings?.contactPhone || undefined}
        email={settings?.contactEmail || undefined}
        address={settings?.address || undefined}
        priceRange="$$"
      />
      {displayedFaqs.length > 0 && (
        <FAQJsonLd
          faqs={displayedFaqs.map((faq) => ({
            question: faq.question,
            answer: faq.answer,
          }))}
        />
      )}

      <div className="overflow-hidden">
        {/* Hero Section */}
        {heroVisible && (
          <HeroSection
            title={heroTitle}
            highlightedWord={heroHighlightedWord}
            subtitle={heroSubtitle}
            primaryBtnText={heroPrimaryBtnText}
            primaryBtnLink={heroPrimaryBtnLink}
            secondaryBtnText={heroSecondaryBtnText}
            secondaryBtnLink={heroSecondaryBtnLink}
            imageUrl={heroImage}
            images={heroPhotos.map((f) => f.url)}
            slideSeconds={galeriHero.heroSlideSeconds}
            frameColor={galeriHero.heroFrameColor}
            frameWidth={galeriHero.heroFrameWidth}
            frameRadius={galeriHero.heroFrameRadius}
            stats={{
              years: heroStatsYears,
              patients: heroStatsPatients,
            }}
          />
        )}

        {/* About Section */}
        {aboutVisible && aboutContent && (
          <AboutSection
            title={aboutTitle}
            content={aboutContent}
            image={aboutImage}
            imagePosition={aboutImagePosition}
            btnText={aboutBtnText}
            btnLink={aboutBtnLink}
          />
        )}

        {/* Pages/Services Section */}
        {pagesVisible && displayedPages.length > 0 && (
          <section className="py-24 bg-white relative">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                  {pagesTitle}
                </h2>
                {pagesSubtitle && (
                  <p className="mt-4 text-lg text-gray-600">{pagesSubtitle}</p>
                )}
              </div>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {displayedPages.map((page, index) => (
                  <Link
                    key={page.id}
                    href={`/${page.slug}`}
                    className="group card-modern p-8 hover-lift"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {page.icon && (
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary/50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                        <DynamicIcon
                          name={page.icon}
                          className="w-7 h-7 text-brand-accent"
                        />
                      </div>
                    )}
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-brand-accent transition-colors">
                      {page.title}
                    </h3>
                    <p className="mt-3 text-gray-600 line-clamp-3 leading-relaxed">
                      {page.description}
                    </p>
                    <span className="mt-6 inline-flex items-center text-sm font-semibold text-brand-accent group-hover:gap-2 transition-all">
                      {pagesReadMoreText}
                      <svg
                        className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQ Section */}
        {faqVisible && displayedFaqs.length > 0 && (
          <FAQSection
            title={faqTitle}
            subtitle={faqSubtitle}
            faqs={displayedFaqs}
          />
        )}

        {/* Blog Section */}
        {blogVisible && displayedPosts.length > 0 && (
          <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                  {blogTitle}
                </h2>
                {blogSubtitle && (
                  <p className="mt-4 text-lg text-gray-600">{blogSubtitle}</p>
                )}
              </div>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {displayedPosts.map((post, index) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group card-modern overflow-hidden hover-lift"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {post.coverImage && (
                      <div className="aspect-video bg-gray-100 img-zoom relative">
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-brand-accent transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-3 text-gray-600 line-clamp-2 leading-relaxed">
                          {post.excerpt}
                        </p>
                      )}
                      <span className="mt-4 inline-flex items-center text-sm font-semibold text-brand-accent">
                        Baca Selengkapnya
                        <svg
                          className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="mt-14 text-center">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-brand-accent/20 bg-brand-primary/30 px-8 py-4 text-base font-semibold text-brand-accent hover:bg-brand-accent hover:text-white hover:border-brand-accent transition-all duration-300"
                >
                  {blogViewAllText}
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        {ctaVisible && (
          <section className="py-24 relative overflow-hidden">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="relative rounded-3xl bg-gradient-to-br from-brand-accent via-brand-secondary to-brand-accent px-8 py-20 text-center sm:px-16 overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2" />

                <div className="relative">
                  <h2 className="text-3xl sm:text-4xl font-bold text-white">
                    {ctaTitle}
                  </h2>
                  {ctaSubtitle && (
                    <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90 leading-relaxed">
                      {ctaSubtitle}
                    </p>
                  )}
                  <Link
                    href={ctaBtnLink}
                    className="mt-10 inline-flex items-center rounded-xl btn-di-merek px-8 py-4 text-base font-semibold text-brand-accent shadow-soft-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    {ctaBtnText}
                    <svg
                      className="w-5 h-5 ml-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
