import { db } from "@/lib/db";
import { PageForm } from "@/components/admin/page-form";

export default async function NewPagePage() {
  // Get all parent pages (those without a parent)
  const parentPages = await db.page.findMany({
    where: { parentId: null },
    select: { id: true, title: true },
    orderBy: { order: "asc" },
  });

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Halaman Baru</h1>
      <PageForm parentPages={parentPages} />
    </div>
  );
}
