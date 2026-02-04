import { Footer } from "./footer";
import { getThemeSettings } from "@/lib/theme";
import { db } from "@/lib/db";

export async function FooterWrapper() {
  const [settings, postCount] = await Promise.all([
    getThemeSettings(),
    db.post.count({
      where: { published: true },
    }),
  ]);

  return (
    <Footer
      siteName={settings.siteName}
      siteDescription={settings.siteDescription}
      logo={settings.logo}
      contactEmail={settings.contactEmail}
      contactPhone={settings.contactPhone}
      contactPhone2={settings.contactPhone2}
      whatsapp={settings.whatsapp}
      address={settings.address}
      workingHours={settings.workingHours}
      facebook={settings.facebook}
      instagram={settings.instagram}
      twitter={settings.twitter}
      youtube={settings.youtube}
      linkedin={settings.linkedin}
      tiktok={settings.tiktok}
      hasBlogPosts={postCount > 0}
    />
  );
}
