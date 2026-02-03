import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageForm } from "@/components/admin/page-form";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPagePage({ params }: EditPageProps) {
  const { id } = await params;

  const [page, parentPages] = await Promise.all([
    db.page.findFirst({ where: { id, deletedAt: null } }),
    db.page.findMany({
      where: { parentId: null, deletedAt: null },
      select: { id: true, title: true },
      orderBy: { order: "asc" },
    }),
  ]);

  if (!page) {
    notFound();
  }

  const initialData = {
    id: page.id,
    title: page.title,
    slug: page.slug,
    description: page.description,
    content: page.content,
    icon: page.icon || "",
    coverImage: page.coverImage || "",
    order: page.order,
    published: page.published,
    showInNav: page.showInNav,
    parentId: page.parentId,
    metaTitle: page.metaTitle || "",
    metaDescription: page.metaDescription || "",
    metaKeywords: page.metaKeywords || "",
    ogImage: page.ogImage || "",
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Sayfayı Düzenle</h1>
      <PageForm
        initialData={initialData}
        isEditing={true}
        parentPages={parentPages}
      />
    </div>
  );
}
