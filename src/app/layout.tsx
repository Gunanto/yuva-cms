import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { db } from "@/lib/db";
import { SKRIP_ANTI_FLASH } from "@/lib/tema";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await db.siteSettings.findFirst().catch(() => null);
  const siteName = settings?.siteName || "Situs Saya";

  return {
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description:
      settings?.siteDescription ||
      "Layanan profesional tepercaya untuk kebutuhan Anda.",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* Anti-flash tema gelap/terang (0.5.0): pasang kelas .dark
            sebelum render pertama dari localStorage/sistem. */}
        <script dangerouslySetInnerHTML={{ __html: SKRIP_ANTI_FLASH }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
