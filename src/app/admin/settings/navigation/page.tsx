import { db } from "@/lib/db";
import { NavItemsManager } from "@/components/admin/settings/nav-items-manager";

export default async function NavigationSettingsPage() {
  const [navItems, pages] = await Promise.all([
    db.navItem.findMany({
      orderBy: { order: "asc" },
      include: {
        page: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    }),
    db.page.findMany({
      where: {
        parentId: null,
        published: true,
      },
      select: {
        id: true,
        title: true,
        slug: true,
      },
      orderBy: { order: "asc" },
    }),
  ]);

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Navigasyon Menüsü</h1>
      <NavItemsManager initialItems={navItems} services={pages} />
    </div>
  );
}
