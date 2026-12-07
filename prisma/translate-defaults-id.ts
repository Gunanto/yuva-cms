import { PrismaClient } from "@prisma/client";

/**
 * Menerjemahkan data awal bawaan template (bahasa Turki) yang sudah terlanjur
 * masuk database menjadi Bahasa Indonesia.
 *
 * Hanya nilai yang persis sama dengan bawaan lama yang diganti, jadi konten
 * yang sudah diubah sendiri lewat panel admin tidak akan disentuh.
 * Aman dijalankan berulang kali.
 */

const prisma = new PrismaClient();

const settingReplacements: Record<string, [string, string][]> = {
  siteName: [
    ["Web Sitem", "Situs Saya"],
    ["Dr. Sunal Dermatoloji", "Situs Saya"],
    ["Dr. Selda Ünal", "Situs Saya"],
  ],
  siteDescription: [
    [
      "İhtiyaçlarınıza özel profesyonel hizmetler",
      "Layanan profesional yang disesuaikan dengan kebutuhan Anda",
    ],
  ],
  contactPhone: [["+90 555 555 5555", "+62 812 3456 7890"]],
  heroTitle: [["Web Sitemize Hoş Geldiniz", "Selamat Datang di Situs Kami"]],
  heroHighlightedWord: [["Hoş Geldiniz", "Selamat Datang"]],
  heroSubtitle: [
    [
      "İhtiyaçlarınıza özel profesyonel hizmetler sunuyoruz. Beklentilerinizi aşan kaliteli sonuçlar için buradayız.",
      "Kami menyediakan layanan profesional yang disesuaikan dengan kebutuhan Anda. Kami hadir untuk memberikan hasil berkualitas yang melampaui harapan Anda.",
    ],
  ],
  heroPrimaryBtnText: [["Başlayın", "Mulai"]],
  heroPrimaryBtnLink: [["/iletisim", "/kontak"]],
  heroSecondaryBtnText: [["Hakkımda", "Tentang"]],
  heroSecondaryBtnLink: [["/hakkimda", "/tentang"]],
  pagesTitle: [["Hizmetlerimiz", "Layanan Kami"]],
  pagesSubtitle: [
    ["Geniş hizmet yelpazemizi keşfedin", "Jelajahi beragam layanan kami"],
  ],
  pagesReadMoreText: [["Detaylı Bilgi", "Informasi Lengkap"]],
  blogSubtitle: [["En son haberler ve içgörüler", "Berita dan wawasan terbaru"]],
  blogViewAllText: [["Tüm Yazıları Gör", "Lihat Semua Tulisan"]],
  aboutTitle: [["Hakkımda", "Tentang"]],
  aboutContent: [
    [
      "<p>Profesyonel hizmetlerimizle müşterilerimize en iyi deneyimi sunmayı hedefliyoruz. Kalite ve güvenilirlik önceliğimizdir.</p>",
      "<p>Kami berkomitmen memberikan pengalaman terbaik kepada pelanggan melalui layanan profesional kami. Kualitas dan kepercayaan adalah prioritas utama kami.</p>",
    ],
  ],
  aboutBtnText: [["Daha Fazla", "Selengkapnya"]],
  aboutBtnLink: [["/hakkimda", "/tentang"]],
  faqTitle: [["Sık Sorulan Sorular", "Pertanyaan yang Sering Diajukan"]],
  faqSubtitle: [["Merak edilenler", "Hal-hal yang sering ditanyakan"]],
  ctaTitle: [["Başlamaya Hazır mısınız?", "Siap untuk Memulai?"]],
  ctaSubtitle: [
    [
      "Uzman ekibimiz hedeflerinize ulaşmanıza yardımcı olmaya hazır. Ücretsiz danışmanlık için bugün bize ulaşın.",
      "Tim ahli kami siap membantu Anda mencapai tujuan. Hubungi kami hari ini untuk konsultasi gratis.",
    ],
  ],
  ctaBtnText: [["İletişime Geçin", "Hubungi Kami"]],
  ctaBtnLink: [["/iletisim", "/kontak"]],
};

const navReplacements: { fromTitle: string; fromHref: string; title: string; href: string }[] = [
  { fromTitle: "Ana Sayfa", fromHref: "/", title: "Beranda", href: "/" },
  { fromTitle: "Hakkımda", fromHref: "/hakkimda", title: "Tentang", href: "/tentang" },
  { fromTitle: "İletişim", fromHref: "/iletisim", title: "Kontak", href: "/kontak" },
];

async function main() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

  if (settings) {
    const data: Record<string, string> = {};
    for (const [field, pairs] of Object.entries(settingReplacements)) {
      const current = (settings as Record<string, unknown>)[field];
      const match = pairs.find(([oldValue]) => oldValue === current);
      if (match) data[field] = match[1];
    }
    if (Object.keys(data).length > 0) {
      await prisma.siteSettings.update({ where: { id: "default" }, data });
      console.log(
        `Pengaturan situs diterjemahkan: ${Object.keys(data).join(", ")}`,
      );
    } else {
      console.log("Pengaturan situs tidak memakai teks bawaan lama, dilewati.");
    }
  }

  for (const item of navReplacements) {
    const result = await prisma.navItem.updateMany({
      where: { title: item.fromTitle, href: item.fromHref },
      data: { title: item.title, href: item.href },
    });
    if (result.count > 0) {
      console.log(`Menu "${item.fromTitle}" menjadi "${item.title}" (${item.href})`);
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
