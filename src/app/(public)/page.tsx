import Link from "next/link";
import { db } from "@/lib/db";

export default async function HomePage() {
  const [settings, pages, posts] = await Promise.all([
    db.siteSettings.findFirst(),
    db.page.findMany({
      where: { published: true, parentId: null },
      orderBy: { order: "asc" },
    }),
    db.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
    }),
  ]);

  // Hero settings with defaults
  const heroTitle = settings?.heroTitle || "Welcome to Our Website";
  const heroHighlightedWord = settings?.heroHighlightedWord || "Website";
  const heroSubtitle = settings?.heroSubtitle || "Professional services tailored to your needs. Modern technology and expert team at your service.";
  const heroPrimaryBtnText = settings?.heroPrimaryBtnText || "Get Started";
  const heroPrimaryBtnLink = settings?.heroPrimaryBtnLink || "/contact";
  const heroSecondaryBtnText = settings?.heroSecondaryBtnText || "About Us";
  const heroSecondaryBtnLink = settings?.heroSecondaryBtnLink || "/about";
  const heroVisible = settings?.heroVisible ?? true;

  // Pages section settings with defaults
  const pagesTitle = settings?.pagesTitle || "Our Services";
  const pagesSubtitle = settings?.pagesSubtitle || "Explore our wide range of services";
  const pagesLimit = settings?.pagesLimit ?? 6;
  const pagesReadMoreText = settings?.pagesReadMoreText || "Learn More";
  const pagesVisible = settings?.pagesVisible ?? true;

  // Blog settings with defaults
  const blogTitle = settings?.blogTitle || "Blog";
  const blogSubtitle = settings?.blogSubtitle || "Latest news and insights";
  const blogLimit = settings?.blogLimit ?? 3;
  const blogViewAllText = settings?.blogViewAllText || "View All Posts";
  const blogVisible = settings?.blogVisible ?? true;

  // CTA settings with defaults
  const ctaTitle = settings?.ctaTitle || "Ready to Get Started?";
  const ctaSubtitle = settings?.ctaSubtitle || "Our expert team is ready to help you achieve your goals.";
  const ctaBtnText = settings?.ctaBtnText || "Contact Us";
  const ctaBtnLink = settings?.ctaBtnLink || "/contact";
  const ctaVisible = settings?.ctaVisible ?? true;

  // Apply limits
  const displayedPages = pages.slice(0, pagesLimit);
  const displayedPosts = posts.slice(0, blogLimit);

  // Function to render hero title with highlighted word
  const renderHeroTitle = () => {
    if (!heroHighlightedWord || !heroTitle.includes(heroHighlightedWord)) {
      return heroTitle;
    }
    const parts = heroTitle.split(heroHighlightedWord);
    return (
      <>
        {parts[0]}
        <span className="text-brand-accent">{heroHighlightedWord}</span>
        {parts.slice(1).join(heroHighlightedWord)}
      </>
    );
  };

  return (
    <div>
      {/* Hero Section */}
      {heroVisible && (
        <section className="bg-gradient-to-br from-brand-primary to-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
                {renderHeroTitle()}
              </h1>
              {heroSubtitle && (
                <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
                  {heroSubtitle}
                </p>
              )}
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link
                  href={heroPrimaryBtnLink}
                  className="rounded-lg bg-brand-accent px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-brand-secondary transition-colors"
                >
                  {heroPrimaryBtnText}
                </Link>
                <Link
                  href={heroSecondaryBtnLink}
                  className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                >
                  {heroSecondaryBtnText}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Pages/Services Section */}
      {pagesVisible && displayedPages.length > 0 && (
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900">{pagesTitle}</h2>
              {pagesSubtitle && (
                <p className="mt-4 text-lg text-gray-600">{pagesSubtitle}</p>
              )}
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {displayedPages.map((page) => (
                <Link
                  key={page.id}
                  href={`/${page.slug}`}
                  className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-brand-secondary transition-all"
                >
                  <h3 className="text-xl font-semibold text-gray-900 group-hover:text-brand-accent">
                    {page.title}
                  </h3>
                  <p className="mt-3 text-gray-600 line-clamp-3">
                    {page.description}
                  </p>
                  <span className="mt-4 inline-flex items-center text-sm font-medium text-brand-accent">
                    {pagesReadMoreText} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog Section */}
      {blogVisible && displayedPosts.length > 0 && (
        <section className="bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900">{blogTitle}</h2>
              {blogSubtitle && (
                <p className="mt-4 text-lg text-gray-600">{blogSubtitle}</p>
              )}
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {displayedPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-all"
                >
                  {post.coverImage && (
                    <div className="aspect-video bg-gray-100">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-brand-accent">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-2 text-gray-600 line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link
                href="/blog"
                className="inline-flex items-center text-base font-medium text-brand-accent hover:text-brand-secondary"
              >
                {blogViewAllText} →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      {ctaVisible && (
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-brand-accent px-6 py-16 text-center sm:px-12">
              <h2 className="text-3xl font-bold text-white">{ctaTitle}</h2>
              {ctaSubtitle && (
                <p className="mx-auto mt-4 max-w-2xl text-lg text-white/80">
                  {ctaSubtitle}
                </p>
              )}
              <Link
                href={ctaBtnLink}
                className="mt-8 inline-flex items-center rounded-lg bg-white px-6 py-3 text-base font-medium text-brand-accent shadow-sm hover:bg-gray-50 transition-colors"
              >
                {ctaBtnText}
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
