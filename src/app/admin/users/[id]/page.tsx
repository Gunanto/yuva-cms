import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { UserForm } from "@/components/admin/user-form";

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const session = await auth();

  // Only SUPER_ADMIN can edit users
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    redirect("/admin/users");
  }

  const { id } = await params;

  const user = await db.user.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Kullanıcı Düzenle</h1>
      <UserForm
        initialData={{
          id: user.id,
          email: user.email,
          name: user.name || "",
          role: user.role as "SUPER_ADMIN" | "ADMIN" | "EDITOR",
        }}
        isEditing
      />
    </div>
  );
}
