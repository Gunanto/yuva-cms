import { Footer } from "./footer";
import { getThemeSettings } from "@/lib/theme";

export async function FooterWrapper() {
  const settings = await getThemeSettings();

  return (
    <Footer
      siteName={settings.siteName}
      siteDescription={settings.siteDescription}
      logo={settings.logo}
      contactEmail={settings.contactEmail}
      contactPhone={settings.contactPhone}
      address={settings.address}
    />
  );
}
