import { PrismaClient } from "@prisma/client";

/**
 * Mengisi konten awal website SMP Negeri 1 Punggur.
 *
 * Jalankan SEKALI di server setelah deploy:
 *   bun prisma/isi-awal-sekolah.ts
 * lalu bangun ulang aplikasi (misalnya lewat ./deploy.sh) agar halaman
 * beranda yang dibuat saat build memakai isi terbaru.
 *
 * Skrip ini menimpa pengaturan situs dengan isi awal sekolah, jadi jangan
 * dijalankan lagi setelah konten diubah lewat panel admin. Artikel pertama
 * hanya dibuat bila belum ada.
 */

const prisma = new PrismaClient();

const aboutContent = `<p>SMP Negeri 1 Punggur adalah sekolah menengah pertama negeri berakreditasi A di Kecamatan Punggur, Kabupaten Lampung Tengah, Provinsi Lampung. Sekolah ini melayani peserta didik sejak 20 November 1984 dan beralamat di Jl. Pendidikan No. 2, Tanggulangin, Kecamatan Punggur. NPSN sekolah ini adalah 10801933.</p>
<p>Dengan visi mewujudkan murid yang bertakwa, cerdas, terampil, sehat, ramah, dan berbudaya, sekolah mengembangkan pembelajaran yang menumbuhkan akhlak mulia, prestasi, kecakapan berteknologi, kesehatan jasmani dan rohani, keramahan, serta penghargaan terhadap kearifan lokal.</p>
<h2>Sambutan Kepala Sekolah</h2>
<p>Assalamu'alaikum warahmatullahi wabarakatuh.</p>
<p>Selamat datang di website resmi SMP Negeri 1 Punggur. Website ini kami hadirkan sebagai sarana informasi dan komunikasi antara sekolah, murid, orang tua, dan masyarakat.</p>
<p>Kami berkomitmen mewujudkan murid yang bertakwa, cerdas, terampil, sehat, ramah, dan berbudaya, melalui pembelajaran yang bermutu dan lingkungan sekolah yang aman serta menyenangkan. Semoga website ini bermanfaat bagi kita semua.</p>
<p>Wassalamu'alaikum warahmatullahi wabarakatuh.</p>
<p><strong>Siti Asiyah, S.Pd., M.Pd.</strong><br />Kepala Sekolah</p>`;

async function main() {
  const settings = await prisma.siteSettings.findFirst();
  const data = {
    siteName: "SMP Negeri 1 Punggur",
    siteDescription:
      "Website resmi SMP Negeri 1 Punggur, Kecamatan Punggur, Kabupaten Lampung Tengah — berakreditasi A, mewujudkan murid yang bertakwa, cerdas, terampil, sehat, ramah, dan berbudaya.",
    address:
      "Jl. Pendidikan No. 2, Tanggulangin, Kec. Punggur, Kab. Lampung Tengah, Lampung",
    // Kosongkan contoh bawaan template; isi dari panel admin bila sudah ada
    // data resmi sekolah.
    contactEmail:
      settings?.contactEmail === "info@example.com"
        ? null
        : settings?.contactEmail,
    contactPhone:
      settings?.contactPhone === "+62 812 3456 7890" ||
      settings?.contactPhone === "+90 555 555 5555"
        ? null
        : settings?.contactPhone,
    heroTitle: "Selamat Datang di SMP Negeri 1 Punggur",
    heroHighlightedWord: "SMP Negeri 1 Punggur",
    heroSubtitle:
      "Terwujudnya murid yang bertakwa, cerdas, terampil, sehat, ramah, dan berbudaya.",
    heroPrimaryBtnText: "Profil Sekolah",
    heroPrimaryBtnLink: "/tentang",
    heroSecondaryBtnText: "Berita Sekolah",
    heroSecondaryBtnLink: "/blog",
    heroVisible: true,
    // Sembunyikan statistik bawaan template (tahun pengalaman/pelanggan).
    heroStatsYears: 0,
    heroStatsPatients: 0,
    pagesTitle: "Jelajahi Sekolah Kami",
    pagesSubtitle: "Profil, program, dan informasi untuk murid serta orang tua",
    pagesReadMoreText: "Informasi Lengkap",
    pagesVisible: true,
    blogTitle: "Berita Sekolah",
    blogSubtitle: "Kegiatan dan pengumuman terbaru dari SMP Negeri 1 Punggur",
    blogViewAllText: "Lihat Semua Berita",
    blogVisible: true,
    aboutTitle: "Tentang Sekolah",
    aboutContent,
    aboutBtnText: "Selengkapnya",
    aboutBtnLink: "/tentang",
    aboutVisible: true,
    faqTitle: "Pertanyaan yang Sering Diajukan",
    faqSubtitle: "Hal-hal yang sering ditanyakan",
    ctaTitle: "Ada yang ingin ditanyakan?",
    ctaSubtitle:
      "Hubungi kami untuk informasi seputar sekolah, PPDB, dan layanan administrasi.",
    ctaBtnText: "Hubungi Kami",
    ctaBtnLink: "/kontak",
    ctaVisible: true,
  };

  if (settings) {
    await prisma.siteSettings.update({ where: { id: settings.id }, data });
  } else {
    await prisma.siteSettings.create({ data: { id: "default", ...data } });
  }
  console.log("Pengaturan situs SMP Negeri 1 Punggur terisi.");

  const menu = [
    { title: "Beranda", href: "/", order: 0, isProtected: true },
    { title: "Tentang", href: "/tentang", order: 10, isProtected: false },
    { title: "Berita", href: "/blog", order: 100, isProtected: false },
    { title: "Kontak", href: "/kontak", order: 200, isProtected: false },
  ];
  for (const item of menu) {
    const existing = await prisma.navItem.findFirst({
      where: { OR: [{ href: item.href }, { title: item.title }] },
    });
    if (existing) {
      await prisma.navItem.update({
        where: { id: existing.id },
        data: { title: item.title, href: item.href, order: item.order },
      });
    } else {
      await prisma.navItem.create({
        data: { ...item, type: "INTERNAL", openInNewTab: false },
      });
    }
  }
  console.log("Menu navigasi terisi: Beranda, Tentang, Berita, Kontak.");

  const slug = "selamat-datang-di-website-resmi-smp-negeri-1-punggur";
  const existingPost = await prisma.post.findUnique({ where: { slug } });
  if (!existingPost) {
    const author =
      (await prisma.user.findFirst({
        where: { role: "SUPER_ADMIN", deletedAt: null },
      })) ??
      (await prisma.user.findFirst({ where: { deletedAt: null } }));
    if (author) {
      await prisma.post.create({
        data: {
          title: "Selamat Datang di Website Resmi SMP Negeri 1 Punggur",
          slug,
          excerpt:
            "Website resmi SMP Negeri 1 Punggur kini hadir sebagai sarana informasi dan komunikasi sekolah, murid, orang tua, dan masyarakat.",
          content: `<p>Selamat datang di website resmi SMP Negeri 1 Punggur. Melalui website ini, murid, orang tua, dan masyarakat dapat mengikuti profil sekolah, berita kegiatan, serta pengumuman penting dari sekolah.</p>
<p>Silakan jelajahi menu <a href="/tentang">Tentang</a> untuk mengenal sekolah kami, menu <a href="/blog">Berita</a> untuk kegiatan dan pengumuman terbaru, dan menu <a href="/kontak">Kontak</a> bila ada yang ingin ditanyakan, termasuk seputar PPDB dan layanan administrasi.</p>
<p>Terima kasih atas kunjungan Anda. Semoga website ini bermanfaat.</p>`,
          published: true,
          publishedAt: new Date(),
          authorId: author.id,
        },
      });
      console.log("Artikel pertama dibuat dan diterbitkan.");
    } else {
      console.log("Tidak ada pengguna admin, artikel pertama dilewati.");
    }
  } else {
    console.log("Artikel pertama sudah ada, dilewati.");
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
