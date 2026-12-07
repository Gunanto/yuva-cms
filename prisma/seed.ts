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
      siteName: "Situs Saya",
      siteDescription: "Layanan profesional yang disesuaikan dengan kebutuhan Anda",
      contactEmail: "info@example.com",
      contactPhone: "+62 812 3456 7890",
      // Homepage settings
      heroTitle: "Selamat Datang di Situs Kami",
      heroHighlightedWord: "Selamat Datang",
      heroSubtitle:
        "Kami menyediakan layanan profesional yang disesuaikan dengan kebutuhan Anda. Kami hadir untuk memberikan hasil berkualitas yang melampaui harapan Anda.",
      heroPrimaryBtnText: "Mulai",
      heroPrimaryBtnLink: "/kontak",
      heroSecondaryBtnText: "Tentang",
      heroSecondaryBtnLink: "/tentang",
      heroVisible: true,
      pagesTitle: "Layanan Kami",
      pagesSubtitle: "Jelajahi beragam layanan kami",
      pagesLimit: 6,
      pagesReadMoreText: "Informasi Lengkap",
      pagesVisible: true,
      blogTitle: "Blog",
      blogSubtitle: "Berita dan wawasan terbaru",
      blogLimit: 3,
      blogViewAllText: "Lihat Semua Tulisan",
      blogVisible: true,
      // About Section
      aboutTitle: "Tentang",
      aboutContent:
        "<p>Kami berkomitmen memberikan pengalaman terbaik kepada pelanggan melalui layanan profesional kami. Kualitas dan kepercayaan adalah prioritas utama kami.</p>",
      aboutImage: null,
      aboutBtnText: "Selengkapnya",
      aboutBtnLink: "/tentang",
      aboutImagePosition: "right",
      aboutVisible: true,
      // FAQ Section
      faqTitle: "Pertanyaan yang Sering Diajukan",
      faqSubtitle: "Hal-hal yang sering ditanyakan",
      faqVisible: true,
      // CTA Section
      ctaTitle: "Siap untuk Memulai?",
      ctaSubtitle:
        "Tim ahli kami siap membantu Anda mencapai tujuan. Hubungi kami hari ini untuk konsultasi gratis.",
      ctaBtnText: "Hubungi Kami",
      ctaBtnLink: "/kontak",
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
          title: "Beranda",
          href: "/",
          type: "INTERNAL",
          order: 0,
          isProtected: true,
          openInNewTab: false,
        },
        {
          title: "Tentang",
          href: "/tentang",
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
          title: "Kontak",
          href: "/kontak",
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
