import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ServiceForm } from "@/components/admin/service-form";

interface EditServicePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditServicePage({ params }: EditServicePageProps) {
  const { id } = await params;

  const [service, parentServices] = await Promise.all([
    db.service.findUnique({ where: { id } }),
    db.service.findMany({
      where: { parentId: null },
      select: { id: true, title: true },
      orderBy: { order: "asc" },
    }),
  ]);

  if (!service) {
    notFound();
  }

  const initialData = {
    id: service.id,
    title: service.title,
    slug: service.slug,
    description: service.description,
    content: service.content,
    icon: service.icon || "",
    coverImage: service.coverImage || "",
    order: service.order,
    published: service.published,
    showInNav: service.showInNav,
    parentId: service.parentId,
    metaTitle: service.metaTitle || "",
    metaDescription: service.metaDescription || "",
    metaKeywords: service.metaKeywords || "",
    ogImage: service.ogImage || "",
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Sayfayı Düzenle</h1>
      <ServiceForm initialData={initialData} isEditing parentServices={parentServices} />
    </div>
  );
}
