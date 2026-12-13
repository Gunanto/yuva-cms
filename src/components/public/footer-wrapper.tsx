import { Footer } from "./footer";
import { getSekolahPusat, getThemeSettings } from "@/lib/theme";
import { db } from "@/lib/db";

export async function FooterWrapper() {
  const [settings, postCount, sekolah] = await Promise.all([
    getThemeSettings(),
    db.post.count({
      where: { published: true },
    }),
    getSekolahPusat(),
  ]);

  return (
    <Footer
      // Nama di footer publik dari pusat GezyLogin (0.4.0). Baris
      // hak cipta sekolah yang ada ("© tahun <nama>. Seluruh hak
      // cipta dilindungi.") dipertahankan apa adanya — footer_text
      // pusat adalah footer panel aplikasi Gezy, bukan pengganti
      // footer publik sekolah; deskripsi/kontak/sosial tetap konten
      // yang ditulis admin.
      siteName={sekolah.namaSekolah}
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
