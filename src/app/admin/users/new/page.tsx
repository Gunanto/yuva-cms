import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { UserForm } from "@/components/admin/user-form";

export default async function NewUserPage() {
  const session = await auth();

  // Only SUPER_ADMIN can create users
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    redirect("/admin/users");
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Yeni Kullanıcı</h1>
      <UserForm />
    </div>
  );
}
