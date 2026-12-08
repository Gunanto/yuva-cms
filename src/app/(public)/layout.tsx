import { NavbarWrapper } from "@/components/public/navbar-wrapper";
import { FooterWrapper } from "@/components/public/footer-wrapper";
import { WhatsAppWrapper } from "@/components/public/whatsapp-wrapper";
import { RunningText } from "@/components/public/running-text";
import { ThemeProvider } from "@/components/theme-provider";
import { getThemeSettings } from "@/lib/theme";

// Pengaturan admin (warna merek, teks berjalan, menu) langsung berlaku
// tanpa membangun ulang situs.
export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getThemeSettings();

  return (
    <ThemeProvider settings={settings}>
      <NavbarWrapper />
      <main className="min-h-screen">{children}</main>
      <FooterWrapper />
      <WhatsAppWrapper />
      <RunningText />
    </ThemeProvider>
  );
}
