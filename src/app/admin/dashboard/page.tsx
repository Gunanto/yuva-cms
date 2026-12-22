import Link from "next/link";
import { db } from "@/lib/db";
import {
  Eye,
  FileStack,
  HelpCircle,
  Image as ImageIcon,
  MessageSquare,
  PenLine,
} from "lucide-react";

// Dasbor (0.7.5): enam kartu ringkasan bergradasi warna-warni teks
// di tengah (pola kartu dasbor GezyAsko 0.2.1), tiap kartu menaut
// ke halaman pengelolaannya. Hitungan adalah hitungan AKTIF:
// artikel/halaman terhapus lunak (deletedAt terisi) tidak ikut —
// sebelumnya count() polos menghitungnya juga — dan angka utama
// adalah yang terbit/aktif/baru, totalnya jadi sublabel. Gezy-Web
// tidak punya konsep periode ajaran, jadi "aktif" di sini berarti
// terbit/aktif/belum selesai, bukan periode berjalan.
export default async function DashboardPage() {
  const [
    postsCount,
    publishedPostsCount,
    pagesCount,
    publishedPagesCount,
    faqsCount,
    publishedFaqsCount,
    newMessagesCount,
    unrepliedMessagesCount,
    heroPhotosCount,
    activeHeroPhotosCount,
  ] = await Promise.all([
    db.post.count({ where: { deletedAt: null } }),
    db.post.count({ where: { published: true, deletedAt: null } }),
    db.page.count({ where: { deletedAt: null } }),
    db.page.count({ where: { published: true, deletedAt: null } }),
    db.fAQ.count(),
    db.fAQ.count({ where: { published: true } }),
    db.contactSubmission.count({ where: { status: "NEW" } }),
    db.contactSubmission.count({ where: { status: { in: ["NEW", "READ"] } } }),
    db.heroPhoto.count(),
    db.heroPhoto.count({ where: { active: true } }),
  ]);

  const stats = [
    {
      name: "Artikel Terbit",
      value: publishedPostsCount,
      sub: `dari ${postsCount} artikel`,
      icon: Eye,
      href: "/admin/posts",
      kelas: "kartu-dasbor-1",
    },
    {
      name: "Draf Artikel",
      value: postsCount - publishedPostsCount,
      sub: "belum terbit",
      icon: PenLine,
      href: "/admin/posts",
      kelas: "kartu-dasbor-2",
    },
    {
      name: "Halaman Terbit",
      value: publishedPagesCount,
      sub: `dari ${pagesCount} halaman`,
      icon: FileStack,
      href: "/admin/pages",
      kelas: "kartu-dasbor-3",
    },
    {
      name: "FAQ Terbit",
      value: publishedFaqsCount,
      sub: `dari ${faqsCount} FAQ`,
      icon: HelpCircle,
      href: "/admin/faqs",
      kelas: "kartu-dasbor-4",
    },
    {
      name: "Pesan Baru",
      value: newMessagesCount,
      sub: `${unrepliedMessagesCount} belum dibalas`,
      icon: MessageSquare,
      href: "/admin/contact",
      kelas: "kartu-dasbor-5",
    },
    {
      name: "Foto Hero Aktif",
      value: activeHeroPhotosCount,
      sub: `dari ${heroPhotosCount} foto`,
      icon: ImageIcon,
      href: "/admin/settings/homepage/hero",
      kelas: "kartu-dasbor-6",
    },
  ];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Dasbor</h1>
      <p className="mb-8 text-sm text-gray-500">
        Ringkasan konten aktif situs. Klik kartu untuk membuka halaman
        pengelolaannya.
      </p>

      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className={`kartu-dasbor ${stat.kelas}`}
          >
            <span className="kartu-dasbor-ikon">
              <stat.icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="kartu-dasbor-angka">{stat.value}</span>
            <span className="kartu-dasbor-label">{stat.name}</span>
            <span className="kartu-dasbor-sub">{stat.sub}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
