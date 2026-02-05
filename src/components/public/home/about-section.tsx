import Image from "next/image";
import Link from "next/link";

interface AboutSectionProps {
  title: string;
  content: string;
  image?: string | null;
  imagePosition: "left" | "right";
  btnText?: string | null;
  btnLink?: string | null;
}

export function AboutSection({
  title,
  content,
  image,
  imagePosition,
  btnText,
  btnLink,
}: AboutSectionProps) {
  const hasImage = !!image;

  return (
    <section className="py-24 bg-gradient-to-b from-white to-gray-50/50 relative overflow-hidden">
      {/* Subtle decorative element */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-brand-primary/30 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`flex flex-col gap-12 lg:gap-16 ${
            hasImage ? "lg:flex-row lg:items-center" : ""
          } ${imagePosition === "left" && hasImage ? "lg:flex-row-reverse" : ""}`}
        >
          {/* Content */}
          <div className={hasImage ? "lg:w-1/2" : "max-w-3xl mx-auto text-center"}>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">{title}</h2>
            <div
              className="prose prose-lg prose-gray max-w-none text-gray-600 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: content }}
            />
            {btnText && btnLink && (
              <div className={`mt-8 ${!hasImage ? "text-center" : ""}`}>
                <Link
                  href={btnLink}
                  className="group inline-flex items-center gap-2 rounded-xl bg-brand-accent px-8 py-4 text-base font-semibold text-white shadow-soft hover:shadow-glow hover:scale-105 transition-all duration-300"
                >
                  {btnText}
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            )}
          </div>

          {/* Image */}
          {hasImage && (
            <div className="lg:w-1/2">
              <div className="relative">
                {/* Decorative frame */}
                <div className="absolute -inset-4 bg-gradient-to-br from-brand-primary to-brand-secondary/30 rounded-3xl transform rotate-2" />
                <div className="relative w-full aspect-[4/3]">
                  <Image
                    src={image}
                    alt={title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="rounded-2xl shadow-soft-xl object-cover"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
