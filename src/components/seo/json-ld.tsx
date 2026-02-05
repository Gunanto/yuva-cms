interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// Organization Schema - for business/clinic info
export function OrganizationJsonLd({
  name,
  description,
  url,
  logo,
  telephone,
  email,
  address,
  socialLinks,
}: {
  name: string;
  description?: string;
  url: string;
  logo?: string;
  telephone?: string;
  email?: string;
  address?: string;
  socialLinks?: string[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    "@id": url,
    name,
    description,
    url,
    logo: logo ? { "@type": "ImageObject", url: logo } : undefined,
    telephone,
    email,
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
        }
      : undefined,
    sameAs: socialLinks?.filter(Boolean),
  };

  return <JsonLd data={data} />;
}

// Local Business Schema - for dermatology clinic
export function LocalBusinessJsonLd({
  name,
  description,
  url,
  telephone,
  email,
  address,
  priceRange,
  openingHours,
}: {
  name: string;
  description?: string;
  url: string;
  telephone?: string;
  email?: string;
  address?: string;
  priceRange?: string;
  openingHours?: string[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Dermatology",
    name,
    description,
    url,
    telephone,
    email,
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
        }
      : undefined,
    priceRange,
    openingHoursSpecification: openingHours,
  };

  return <JsonLd data={data} />;
}

// Article Schema - for blog posts
export function ArticleJsonLd({
  title,
  description,
  url,
  image,
  datePublished,
  dateModified,
  authorName,
  publisherName,
  publisherLogo,
}: {
  title: string;
  description?: string;
  url: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  publisherName: string;
  publisherLogo?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url,
    image: image ? [image] : undefined,
    datePublished,
    dateModified,
    author: authorName
      ? {
          "@type": "Person",
          name: authorName,
        }
      : undefined,
    publisher: {
      "@type": "Organization",
      name: publisherName,
      logo: publisherLogo
        ? {
            "@type": "ImageObject",
            url: publisherLogo,
          }
        : undefined,
    },
  };

  return <JsonLd data={data} />;
}

// FAQ Schema - for FAQ sections
export function FAQJsonLd({
  faqs,
}: {
  faqs: { question: string; answer: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return <JsonLd data={data} />;
}

// Breadcrumb Schema
export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return <JsonLd data={data} />;
}

// WebPage Schema - generic page schema
export function WebPageJsonLd({
  title,
  description,
  url,
}: {
  title: string;
  description?: string;
  url: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url,
  };

  return <JsonLd data={data} />;
}

// Medical Service Schema - for service pages
export function MedicalServiceJsonLd({
  name,
  description,
  url,
  provider,
}: {
  name: string;
  description?: string;
  url: string;
  provider: {
    name: string;
    url: string;
  };
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name,
    description,
    url,
    procedureType: "https://schema.org/NoninvasiveProcedure",
    provider: {
      "@type": "MedicalBusiness",
      name: provider.name,
      url: provider.url,
    },
  };

  return <JsonLd data={data} />;
}
