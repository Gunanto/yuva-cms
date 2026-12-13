"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { ChevronDown, Award, Users, Calendar } from "lucide-react";

// Pre-computed particle positions to avoid hydration mismatch
const PARTICLE_POSITIONS = [
  { left: 5, top: 12, delay: 0.2, duration: 18 },
  { left: 15, top: 45, delay: 1.5, duration: 22 },
  { left: 25, top: 78, delay: 3.2, duration: 16 },
  { left: 35, top: 23, delay: 0.8, duration: 20 },
  { left: 45, top: 56, delay: 2.1, duration: 19 },
  { left: 55, top: 89, delay: 4.5, duration: 17 },
  { left: 65, top: 34, delay: 1.2, duration: 21 },
  { left: 75, top: 67, delay: 3.8, duration: 18 },
  { left: 85, top: 15, delay: 0.5, duration: 23 },
  { left: 95, top: 48, delay: 2.8, duration: 16 },
  { left: 10, top: 82, delay: 4.1, duration: 20 },
  { left: 20, top: 38, delay: 1.9, duration: 19 },
  { left: 30, top: 61, delay: 3.5, duration: 17 },
  { left: 40, top: 94, delay: 0.3, duration: 22 },
  { left: 50, top: 27, delay: 2.4, duration: 18 },
  { left: 60, top: 73, delay: 4.8, duration: 21 },
  { left: 70, top: 19, delay: 1.1, duration: 16 },
  { left: 80, top: 52, delay: 3.0, duration: 20 },
  { left: 90, top: 85, delay: 0.7, duration: 19 },
  { left: 8, top: 41, delay: 2.6, duration: 17 },
];

interface HeroSectionProps {
  title: string;
  highlightedWord: string;
  subtitle: string;
  primaryBtnText: string;
  primaryBtnLink: string;
  secondaryBtnText: string;
  secondaryBtnLink: string;
  imageUrl?: string;
  images?: string[];
  slideSeconds?: number;
  frameColor?: string;
  frameWidth?: number;
  frameRadius?: number;
  stats?: {
    years?: number;
    patients?: number;
    rating?: number;
  };
}

// Animated counter hook
function useCountUp(
  end: number,
  duration: number = 2000,
  start: boolean = true,
) {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!start) return;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = timestamp - startTimeRef.current;
      const percentage = Math.min(progress / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - percentage, 4);
      countRef.current = Math.floor(easeOutQuart * end);
      setCount(countRef.current);

      if (percentage < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [end, duration, start]);

  return count;
}

// Stat card component
function StatCard({
  icon: Icon,
  value,
  suffix,
  label,
  delay,
}: {
  icon: React.ElementType;
  value: number;
  suffix: string;
  label: string;
  delay: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const count = useCountUp(value, 2000, isVisible);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`glass-card group transition-all duration-500 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-accent/20 to-brand-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5 text-brand-accent" />
        </div>
        <div>
          <div className="text-2xl font-bold text-gray-900">
            {count}
            {suffix}
          </div>
          <div className="text-sm text-gray-500">{label}</div>
        </div>
      </div>
    </div>
  );
}

export function HeroSection({
  title,
  highlightedWord,
  subtitle,
  primaryBtnText,
  primaryBtnLink,
  secondaryBtnText,
  secondaryBtnLink,
  imageUrl,
  images = [],
  slideSeconds = 5,
  frameColor = "#ffffff",
  frameWidth = 4,
  frameRadius = 24,
  stats = { years: 15, patients: 5000 },
}: HeroSectionProps) {
  // Galeri foto hero (0.6.0): daftar kosong -> foto tunggal lama.
  const daftarFoto = images.length > 0 ? images : imageUrl ? [imageUrl] : [];
  const [indeksFoto, setIndeksFoto] = useState(0);
  useEffect(() => {
    if (daftarFoto.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setIndeksFoto((i) => (i + 1) % daftarFoto.length);
    }, Math.max(2, slideSeconds) * 1000);
    return () => window.clearInterval(timer);
  }, [daftarFoto.length, slideSeconds]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isImageHovered, setIsImageHovered] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      setMousePosition({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Render title with highlighted word
  const renderTitle = () => {
    if (!highlightedWord || !title.includes(highlightedWord)) {
      return title;
    }
    const parts = title.split(highlightedWord);
    return (
      <>
        {parts[0]}
        <span className="gradient-text relative">
          {highlightedWord}
          <svg
            className="absolute -bottom-2 left-0 w-full h-3"
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
          >
            <path
              d="M0,8 Q50,0 100,8 T200,8"
              fill="none"
              stroke="url(#underline-gradient)"
              strokeWidth="3"
              className="animate-draw-line"
            />
            <defs>
              <linearGradient
                id="underline-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="var(--teks-gradien-awal)" />
                <stop offset="100%" stopColor="var(--teks-gradien-akhir)" />
              </linearGradient>
            </defs>
          </svg>
        </span>
        {parts.slice(1).join(highlightedWord)}
      </>
    );
  };

  // Scroll to next section
  const scrollToContent = () => {
    const heroHeight = heroRef.current?.offsetHeight || 0;
    window.scrollTo({ top: heroHeight, behavior: "smooth" });
  };

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100vh] flex items-center overflow-hidden"
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-primary via-white to-brand-secondary/30" />

      {/* Animated grid pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {PARTICLE_POSITIONS.map((particle, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Decorative blobs with parallax */}
      <div
        className="decoration-blob w-[500px] h-[500px] bg-brand-accent/40 -top-32 -right-32 animate-blob"
        style={{
          transform: `translate(${mousePosition.x * 20}px, ${mousePosition.y * 20}px)`,
        }}
      />
      <div
        className="decoration-blob w-[400px] h-[400px] bg-brand-secondary/50 bottom-0 -left-32 animate-blob"
        style={{
          animationDelay: "2s",
          transform: `translate(${mousePosition.x * -15}px, ${mousePosition.y * -15}px)`,
        }}
      />
      <div
        className="decoration-blob w-[300px] h-[300px] bg-brand-primary/60 top-1/2 left-1/3 animate-blob"
        style={{
          animationDelay: "4s",
          transform: `translate(${mousePosition.x * 10}px, ${mousePosition.y * 10}px)`,
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          {/* Text Content */}
          <div className="flex-1 text-center lg:text-left z-10">
            {/* Trust badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-brand-accent/20 shadow-soft mb-8 animate-fade-in-down">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-gray-600">
                Sekolah Berakreditasi A
              </span>
              <Award className="w-4 h-4 text-brand-accent" />
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl lg:text-5xl xl:text-6xl animate-fade-in-up">
              {renderTitle()}
            </h1>

            {subtitle && (
              <p className="mt-8 max-w-2xl text-lg sm:text-xl text-gray-600 leading-relaxed animate-fade-in-up animate-delay-200">
                {subtitle}
              </p>
            )}

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4 animate-fade-in-up animate-delay-300">
              <Link
                href={primaryBtnLink}
                className="btn-modern group relative rounded-2xl bg-brand-accent px-8 py-4 text-base font-semibold text-white shadow-soft hover:shadow-glow transition-all duration-300 overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {primaryBtnText}
                  <svg
                    className="w-5 h-5 transition-transform group-hover:translate-x-1"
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
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-brand-accent to-brand-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
              <Link
                href={secondaryBtnLink}
                className="group rounded-2xl border-2 border-gray-200 bg-white/80 backdrop-blur-sm px-8 py-4 text-base font-semibold text-gray-700 hover:border-brand-accent hover:text-brand-accent hover:bg-white transition-all duration-300"
              >
                <span className="flex items-center gap-2">
                  {secondaryBtnText}
                  <span className="inline-block transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </Link>
            </div>

            {/* Stats - Only show if value > 0 */}
            {(Number(stats.years) > 0 || Number(stats.patients) > 0) && (
              <div className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-4 animate-fade-in-up animate-delay-400">
                {Number(stats.years) > 0 && (
                  <StatCard
                    icon={Calendar}
                    value={stats.years!}
                    suffix="+"
                    label="Tahun Mengabdi"
                    delay={600}
                  />
                )}
                {Number(stats.patients) > 0 && (
                  <StatCard
                    icon={Users}
                    value={stats.patients!}
                    suffix="+"
                    label="Murid Terlayani"
                    delay={800}
                  />
                )}
              </div>
            )}
          </div>

          {/* Hero Image with 3D effect */}
          <div className="flex-1 animate-fade-in-up animate-delay-200 z-10">
            <div
              className="relative perspective-1000"
              onMouseEnter={() => setIsImageHovered(true)}
              onMouseLeave={() => setIsImageHovered(false)}
            >
              {/* Morphing blob background */}
              <div className="absolute -inset-8 animate-morph-blob bg-gradient-to-br from-brand-accent/30 via-brand-secondary/40 to-brand-primary/30 rounded-[60%_40%_30%_70%/60%_30%_70%_40%]" />

              {/* Decorative rings */}
              <div className="absolute -inset-4 border-2 border-brand-accent/20 rounded-full animate-spin-slow" />
              <div className="absolute -inset-8 border border-brand-secondary/10 rounded-full animate-spin-slow-reverse" />

              {/* Image container with 3D tilt */}
              <div
                className="relative transition-transform duration-300 ease-out"
                style={{
                  transform: isImageHovered
                    ? `rotateY(${mousePosition.x * 10}deg) rotateX(${-mousePosition.y * 10}deg)`
                    : "rotateY(0) rotateX(0)",
                }}
              >
                <div
                  className="relative w-full max-w-lg mx-auto aspect-[3/4] overflow-hidden shadow-soft-xl"
                  style={{
                    border: `${frameWidth}px solid ${frameColor}`,
                    borderRadius: frameRadius,
                  }}
                >
                  {daftarFoto.length > 0 ? (
                    daftarFoto.map((src, i) => (
                      <Image
                        key={src}
                        src={src}
                        alt="Gambar utama"
                        fill
                        sizes="(max-width: 1024px) 100vw, 512px"
                        priority={i === 0}
                        loading={i === 0 ? undefined : "lazy"}
                        aria-hidden={i !== indeksFoto}
                        className={`object-cover transition-opacity duration-1000 ${
                          i === indeksFoto ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    ))
                  ) : (
                    <div
                      role="img"
                      aria-label="Gambar utama"
                      className="absolute inset-0 bg-gradient-to-br from-brand-primary via-brand-secondary/60 to-brand-accent/70"
                    />
                  )}
                  {daftarFoto.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2">
                      {daftarFoto.map((src, i) => (
                        <button
                          key={src}
                          type="button"
                          aria-label={`Foto ${i + 1}`}
                          onClick={() => setIndeksFoto(i)}
                          className={`h-2.5 rounded-full transition-all ${
                            i === indeksFoto ? "w-7 bg-white" : "w-2.5 bg-white/60"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Floating glass card */}
                <div className="absolute -bottom-6 -left-6 glass-card animate-float">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-accent to-brand-secondary flex items-center justify-center">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">
                        Guru Berdedikasi
                      </div>
                      <div className="text-sm text-gray-500">Mendampingi Murid</div>
                    </div>
                  </div>
                </div>

                {/* Another floating element */}
                <div
                  className="absolute -top-4 -right-4 glass-card animate-float"
                  style={{ animationDelay: "1s" }}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary border-2 border-white"
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium text-gray-600">
                      Murid Berkarakter
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave divider */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          className="w-full h-24 fill-white"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
        >
          <path d="M0,50 C360,100 1080,0 1440,50 L1440,100 L0,100 Z" />
        </svg>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={scrollToContent}
        className="absolute bottom-32 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-400 hover:text-brand-accent transition-colors cursor-pointer group"
      >
        <span className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
          Jelajahi
        </span>
        <div className="w-8 h-12 rounded-full border-2 border-current flex items-start justify-center p-2">
          <div className="w-1.5 h-3 rounded-full bg-current animate-scroll-indicator" />
        </div>
        <ChevronDown className="w-5 h-5 animate-bounce" />
      </button>
    </section>
  );
}
