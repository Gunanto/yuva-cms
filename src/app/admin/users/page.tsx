import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Plus, Edit, Shield, ShieldCheck, UserCog, Users, Eye, Calendar, Link2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { akunPusatLabel } from "@/lib/lepas-tautan";
import { LepasTautanButton } from "@/components/admin/lepas-tautan-button";

const roleConfig = {
  SUPER_ADMIN: {
    label: "Super Admin",
    icon: ShieldCheck,
    color: "bg-purple-100 text-purple-700",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
  },
  ADMIN: {
    label: "Admin",
    icon: Shield,
    color: "bg-blue-100 text-blue-700",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
  EDITOR: {
    label: "Editor",
    icon: UserCog,
    color: "bg-gray-100 text-gray-700",
    iconBg: "bg-gray-100",
    iconColor: "text-gray-600",
  },
  VIEWER: {
    label: "Hanya Lihat",
    icon: Eye,
    color: "bg-amber-100 text-amber-800",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
  },
};

export default async function UsersPage() {
  const session = await auth();

  // Only SUPER_ADMIN and ADMIN can view users
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    redirect("/admin/dashboard");
  }

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";

  const users = await db.user.findMany({
    where: {
      deletedAt: null,
      // SUPER_ADMIN hanya tampil untuk SUPER_ADMIN (supaya tautan
      // SSO-nya bisa dilihat/dilepas super admin lain); ADMIN tetap
      // tidak melihatnya seperti sebelumnya.
      ...(isSuperAdmin ? {} : { role: { not: "SUPER_ADMIN" as const } }),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      gezyloginSub: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const editorCount = users.filter((u) => u.role === "EDITOR").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengguna</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola pengguna sistem. Pengguna tertaut GezyLogin yang
            tautannya salah bisa dilepas dengan tombol Lepas tautan —
            sesinya ikut dicabut.
          </p>
        </div>
        {isSuperAdmin && (
          <Link href="/admin/users/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Pengguna Baru
            </Button>
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-indigo-100">
                <Users className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{users.length}</p>
                <p className="text-sm text-gray-500">Total Pengguna</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-100">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{adminCount}</p>
                <p className="text-sm text-gray-500">Admin</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gray-100">
                <UserCog className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{editorCount}</p>
                <p className="text-sm text-gray-500">Editor</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Semua Pengguna
          </CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada pengguna.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((user) => {
                const role = roleConfig[user.role as keyof typeof roleConfig];
                const RoleIcon = role.icon;

                return (
                  <div
                    key={user.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-accent to-brand-secondary flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-semibold">
                          {user.name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-gray-900 truncate">
                            {user.name || "Tanpa Nama"}
                          </h3>
                          <span className={`flex-shrink-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${role.color}`}>
                            <RoleIcon className="h-3 w-3" />
                            {role.label}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                          <span className="truncate">{user.email}</span>
                          <span className="flex-shrink-0 flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(user.createdAt)}
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-gray-500">
                          {user.gezyloginSub ? (
                            <span className="inline-flex items-center gap-1">
                              <Link2 className="h-3.5 w-3.5" />
                              Tertaut GezyLogin · akun pusat:{" "}
                              {akunPusatLabel(user.email, user.gezyloginSub)}
                            </span>
                          ) : (
                            <span>Lokal (tidak tertaut GezyLogin)</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                      {user.gezyloginSub &&
                        (user.id === session.user.id ? (
                          <span className="text-xs text-gray-500 max-w-xs">
                            Akun Anda tertaut GezyLogin — minta admin lain
                            bila tautannya perlu dilepas.
                          </span>
                        ) : (
                          <LepasTautanButton
                            userId={user.id}
                            nama={user.name || user.email}
                          />
                        ))}
                      {isSuperAdmin && (
                        <Link href={`/admin/users/${user.id}`}>
                          <Button variant="outline" size="sm">
                            <Edit className="mr-1.5 h-4 w-4" />
                            Ubah
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
