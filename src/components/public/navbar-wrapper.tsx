import { db } from "@/lib/db";
import { Navbar } from "./navbar";
import { getThemeSettings } from "@/lib/theme";

export async function NavbarWrapper() {
  const [navItems, settings] = await Promise.all([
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
  ]);

  return (
    <Navbar
      items={navItems}
      siteName={settings.siteName}
      logo={settings.logo}
    />
  );
}
