import { db } from "@/lib/db";
import { Navbar } from "./navbar";
import { getSekolahPusat, getThemeSettings } from "@/lib/theme";

export async function NavbarWrapper() {
  const [navItems, settings, postCount, sekolah] = await Promise.all([
    db.navItem.findMany({
      orderBy: { order: "asc" },
      include: {
        page: {
          select: {
            id: true,
            title: true,
            slug: true,
            children: {
              where: { published: true, showInNav: true },
              select: { id: true, title: true, slug: true },
              orderBy: { order: "asc" },
            },
          },
        },
      },
    }),
    getThemeSettings(),
    db.post.count({
      where: { published: true },
    }),
    getSekolahPusat(),
  ]);

  // Filter out blog link if there are no published posts
  const filteredItems = navItems.filter((item) => {
    if (item.type === "INTERNAL" && item.href === "/blog") {
      return postCount > 0;
    }
    return true;
  });

  return (
    <Navbar
      items={filteredItems}
      // Nama di header publik dari pusat GezyLogin (0.4.0); konten
      // halaman/deskripsi yang ditulis admin tidak diubah.
      siteName={sekolah.namaSekolah}
      logo={settings.logo}
    />
  );
}
