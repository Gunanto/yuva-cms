import { db } from "@/lib/db";
import { ServiceForm } from "@/components/admin/service-form";

export default async function NewServicePage() {
  // Get all parent services (those without a parent)
  const parentServices = await db.service.findMany({
    where: { parentId: null },
    select: { id: true, title: true },
    orderBy: { order: "asc" },
  });

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Yeni Sayfa</h1>
      <ServiceForm parentServices={parentServices} />
    </div>
  );
}
