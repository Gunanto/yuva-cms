import Link from "next/link";
import { db } from "@/lib/db";
import { AboutSection } from "@/components/public/home/about-section";
import { FAQSection } from "@/components/public/home/faq-section";
import { DynamicIcon } from "@/components/ui";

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

  // Hero settings with defaults
  const heroTitle = settings?.heroTitle || "Web Sitemize Hoş Geldiniz";
  const heroHighlightedWord = settings?.heroHighlightedWord || "Hoş Geldiniz";
  const heroSubtitle =
    settings?.heroSubtitle ||
    "İhtiyaçlarınıza özel profesyonel hizmetler. Modern teknoloji ve uzman ekibimizle yanınızdayız.";
  const heroPrimaryBtnText = settings?.heroPrimaryBtnText || "Başlayın";
  const heroPrimaryBtnLink = settings?.heroPrimaryBtnLink || "/iletisim";
  const heroSecondaryBtnText = settings?.heroSecondaryBtnText || "Hakkımızda";
  const heroSecondaryBtnLink = settings?.heroSecondaryBtnLink || "/hakkimizda";
  const heroVisible = settings?.heroVisible ?? true;

  // Pages section settings with defaults
  const pagesTitle = settings?.pagesTitle || "Hizmetlerimiz";
  const pagesSubtitle =
    settings?.pagesSubtitle || "Geniş hizmet yelpazemizi keşfedin";
  const pagesLimit = settings?.pagesLimit ?? 6;
  const pagesReadMoreText = settings?.pagesReadMoreText || "Detaylı Bilgi";
  const pagesVisible = settings?.pagesVisible ?? true;

  // Blog settings with defaults
  const blogTitle = settings?.blogTitle || "Blog";
  const blogSubtitle = settings?.blogSubtitle || "En son haberler ve içgörüler";
  const blogLimit = settings?.blogLimit ?? 3;
  const blogViewAllText = settings?.blogViewAllText || "Tüm Yazıları Gör";
  const blogVisible = settings?.blogVisible ?? true;

  // About settings with defaults
  const aboutTitle = settings?.aboutTitle || "Hakkımızda";
  const aboutContent = settings?.aboutContent || "";
  const aboutImage = settings?.aboutImage || null;
  const aboutBtnText = settings?.aboutBtnText || null;
  const aboutBtnLink = settings?.aboutBtnLink || null;
  const aboutImagePosition =
    (settings?.aboutImagePosition as "left" | "right") || "right";
  const aboutVisible = settings?.aboutVisible ?? true;

  // FAQ settings with defaults
  const faqTitle = settings?.faqTitle || "Sık Sorulan Sorular";
  const faqSubtitle = settings?.faqSubtitle || null;
  const faqVisible = settings?.faqVisible ?? true;

  // CTA settings with defaults
  const ctaTitle = settings?.ctaTitle || "Başlamaya Hazır mısınız?";
  const ctaSubtitle =
    settings?.ctaSubtitle ||
    "Uzman ekibimiz hedeflerinize ulaşmanıza yardımcı olmaya hazır.";
  const ctaBtnText = settings?.ctaBtnText || "İletişime Geçin";
  const ctaBtnLink = settings?.ctaBtnLink || "/iletisim";
  const ctaVisible = settings?.ctaVisible ?? true;

  // Apply limits
  const displayedPages = pages.slice(0, pagesLimit);
  const displayedPosts = posts.slice(0, blogLimit);
  const displayedFaqs = faqs;

  // Function to render hero title with highlighted word
  const renderHeroTitle = () => {
    if (!heroHighlightedWord || !heroTitle.includes(heroHighlightedWord)) {
      return heroTitle;
    }
    const parts = heroTitle.split(heroHighlightedWord);
    return (
      <>
        {parts[0]}
        <span className="gradient-text">{heroHighlightedWord}</span>
        {parts.slice(1).join(heroHighlightedWord)}
      </>
    );
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      {heroVisible && (
        <section className="relative min-h-[85vh] flex items-center bg-gradient-to-br from-brand-primary via-brand-primary/50 to-brand-secondary/70 py-24 overflow-hidden">
          {/* Decorative blobs */}
          <div className="decoration-blob w-96 h-96 bg-brand-accent/60 -top-48 -right-48 animate-float" />
          <div
            className="decoration-blob w-72 h-72 bg-brand-secondary/70 bottom-20 -left-36 animate-float"
            style={{ animationDelay: "1s" }}
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
              {/* Text Content */}
              <div className="flex-1 text-center lg:text-left">
                <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl lg:text-5xl xl:text-6xl animate-fade-in-up">
                  {renderHeroTitle()}
                </h1>
                {heroSubtitle && (
                  <p className="mt-8 max-w-2xl text-lg sm:text-xl text-gray-600 leading-relaxed animate-fade-in-up animate-delay-200">
                    {heroSubtitle}
                  </p>
                )}
                <div className="mt-12 flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4 animate-fade-in-up animate-delay-400">
                  <Link
                    href={heroPrimaryBtnLink}
                    className="btn-modern rounded-xl bg-brand-accent px-8 py-4 text-base font-semibold text-white shadow-soft hover:shadow-glow hover:scale-105 transition-all duration-300"
                  >
                    {heroPrimaryBtnText}
                  </Link>
                  <Link
                    href={heroSecondaryBtnLink}
                    className="group rounded-xl border-2 border-gray-200 bg-white/80 backdrop-blur-sm px-8 py-4 text-base font-semibold text-gray-700 hover:border-brand-accent hover:text-brand-accent transition-all duration-300"
                  >
                    {heroSecondaryBtnText}
                    <span className="inline-block ml-2 transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </div>
              </div>

              {/* Hero Image */}
              <div className="flex-1 animate-fade-in-up animate-delay-200">
                <div className="relative">
                  {/* Decorative frame */}
                  <div className="absolute -inset-4 bg-gradient-to-br from-brand-accent/30 to-brand-secondary/40 rounded-3xl transform rotate-3" />
                  <div className="absolute -inset-4 bg-gradient-to-tr from-brand-primary/40 to-transparent rounded-3xl transform -rotate-3" />
                  <img
                    src="https://www.drozlemtekin.com/wp-content/uploads/2024/02/dr-ozlem-tekin-hakkimda-anasayfa.webp"
                    alt="Hero"
                    className="relative w-full max-w-lg mx-auto rounded-2xl shadow-soft-xl object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom gradient fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
        </section>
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
                      <DynamicIcon name={page.icon} className="w-7 h-7 text-brand-accent" />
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
                    <div className="aspect-video bg-gray-100 img-zoom">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover"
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
                      Devamını Oku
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
                  className="mt-10 inline-flex items-center rounded-xl bg-white px-8 py-4 text-base font-semibold text-brand-accent shadow-soft-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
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
  );
}
