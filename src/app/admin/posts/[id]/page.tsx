import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PostForm } from "@/components/admin/post-form";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;

  const post = await db.post.findFirst({ where: { id, deletedAt: null } });

  if (!post) {
    notFound();
  }

  const initialData = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    content: post.content,
    excerpt: post.excerpt || "",
    coverImage: post.coverImage || "",
    published: post.published,
    metaTitle: post.metaTitle || "",
    metaDescription: post.metaDescription || "",
    metaKeywords: post.metaKeywords || "",
    ogImage: post.ogImage || "",
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Yazıyı Düzenle</h1>
      <PostForm initialData={initialData} isEditing />
    </div>
  );
}
