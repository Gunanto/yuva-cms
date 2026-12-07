import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const adminName = process.env.ADMIN_NAME ?? "Super Admin";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123";
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: "SUPER_ADMIN",
      // Hanya ganti password akun yang sudah ada bila ADMIN_PASSWORD
      // memang diberikan secara eksplisit, misalnya oleh skrip deploy.
      ...(process.env.ADMIN_PASSWORD ? { password: hashedPassword } : {}),
    },
    create: {
      email: adminEmail,
      password: hashedPassword,
      name: adminName,
      role: "SUPER_ADMIN",
    },
  });

  console.log({ admin: { email: admin.email, role: admin.role } });

  // Create initial site settings
  const settings = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "Web Sitem",
      siteDescription: "İhtiyaçlarınıza özel profesyonel hizmetler",
      contactEmail: "info@example.com",
      contactPhone: "+90 555 555 5555",
      // Homepage settings
      heroTitle: "Web Sitemize Hoş Geldiniz",
      heroHighlightedWord: "Hoş Geldiniz",
      heroSubtitle:
        "İhtiyaçlarınıza özel profesyonel hizmetler sunuyoruz. Beklentilerinizi aşan kaliteli sonuçlar için buradayız.",
      heroPrimaryBtnText: "Başlayın",
      heroPrimaryBtnLink: "/iletisim",
      heroSecondaryBtnText: "Hakkımda",
      heroSecondaryBtnLink: "/hakkimda",
      heroVisible: true,
      pagesTitle: "Hizmetlerimiz",
      pagesSubtitle: "Geniş hizmet yelpazemizi keşfedin",
      pagesLimit: 6,
      pagesReadMoreText: "Detaylı Bilgi",
      pagesVisible: true,
      blogTitle: "Blog",
      blogSubtitle: "En son haberler ve içgörüler",
      blogLimit: 3,
      blogViewAllText: "Tüm Yazıları Gör",
      blogVisible: true,
      // About Section
      aboutTitle: "Hakkımda",
      aboutContent:
        "<p>Profesyonel hizmetlerimizle müşterilerimize en iyi deneyimi sunmayı hedefliyoruz. Kalite ve güvenilirlik önceliğimizdir.</p>",
      aboutImage: null,
      aboutBtnText: "Daha Fazla",
      aboutBtnLink: "/hakkimda",
      aboutImagePosition: "right",
      aboutVisible: true,
      // FAQ Section
      faqTitle: "Sık Sorulan Sorular",
      faqSubtitle: "Merak edilenler",
      faqVisible: true,
      // CTA Section
      ctaTitle: "Başlamaya Hazır mısınız?",
      ctaSubtitle:
        "Uzman ekibimiz hedeflerinize ulaşmanıza yardımcı olmaya hazır. Ücretsiz danışmanlık için bugün bize ulaşın.",
      ctaBtnText: "İletişime Geçin",
      ctaBtnLink: "/iletisim",
      ctaVisible: true,
    },
  });

  console.log({ settings: { id: settings.id, siteName: settings.siteName } });

  // Create default nav items
  const existingNavItems = await prisma.navItem.count();
  if (existingNavItems === 0) {
    const navItems = await prisma.navItem.createMany({
      data: [
        {
          title: "Ana Sayfa",
          href: "/",
          type: "INTERNAL",
          order: 0,
          isProtected: true,
          openInNewTab: false,
        },
        {
          title: "Hakkımda",
          href: "/hakkimda",
          type: "INTERNAL",
          order: 10,
          isProtected: false,
          openInNewTab: false,
        },
        {
          title: "Blog",
          href: "/blog",
          type: "INTERNAL",
          order: 100,
          isProtected: false,
          openInNewTab: false,
        },
        {
          title: "İletişim",
          href: "/iletisim",
          type: "INTERNAL",
          order: 200,
          isProtected: false,
          openInNewTab: false,
        },
      ],
    });

    console.log("Created default nav items:", navItems);
  } else {
    console.log("Nav items already exist, skipping creation");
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
