import Link from "next/link";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isHanyaLihat } from "@/lib/hanya-lihat";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Plus, Edit, Eye, EyeOff, ChevronRight, FolderOpen, FileText, Layers } from "lucide-react";

export default async function PagesListPage() {
  const hanyaLihat = isHanyaLihat((await auth())?.user?.role);
  // Get all pages with their children (exclude soft-deleted)
  const pages = await db.page.findMany({
    where: { parentId: null, deletedAt: null },
    orderBy: { order: "asc" },
    include: {
      children: {
        where: { deletedAt: null },
        orderBy: { order: "asc" },
      },
    },
  });

  const totalPages = pages.length + pages.reduce((acc, p) => acc + p.children.length, 0);
  const publishedCount = pages.filter((p) => p.published).length +
    pages.reduce((acc, p) => acc + p.children.filter((c) => c.published).length, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Halaman</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola dan ubah konten halaman Anda
          </p>
        </div>
        {!hanyaLihat && (
        <Link href="/admin/pages/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Halaman Baru
          </Button>
        </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-purple-100">
                <Layers className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{totalPages}</p>
                <p className="text-sm text-gray-500">Total Halaman</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-100">
                <FolderOpen className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{pages.length}</p>
                <p className="text-sm text-gray-500">Halaman Utama</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-green-100">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{publishedCount}</p>
                <p className="text-sm text-gray-500">Terbit</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pages List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            Semua Halaman
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pages.length === 0 ? (
            <div className="text-center py-12">
              <Layers className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Belum ada halaman.</p>
              {!hanyaLihat && (
              <Link href="/admin/pages/new">
                <Button variant="outline">Buat halaman pertama Anda</Button>
              </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {pages.map((page) => (
                <div key={page.id} className="border border-gray-100 rounded-xl overflow-hidden">
                  {/* Parent Page */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-50/50">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="p-2 rounded-lg bg-blue-100">
                        <FolderOpen className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-900 truncate">
                            {page.title}
                          </h3>
                          {page.published ? (
                            <span className="flex-shrink-0 flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                              <Eye className="h-3 w-3" />
                              Terbit
                            </span>
                          ) : (
                            <span className="flex-shrink-0 flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
                              <EyeOff className="h-3 w-3" />
                              Draf
                            </span>
                          )}
                          {page.showInNav && (
                            <span className="flex-shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                              Di Menu
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-500 truncate">
                          {page.description}
                        </p>
                      </div>
                    </div>
                    {!hanyaLihat && (
                    <Link href={`/admin/pages/${page.id}`}>
                      <Button variant="outline" size="sm">
                        <Edit className="mr-1.5 h-4 w-4" />
                        Ubah
                      </Button>
                    </Link>
                    )}
                  </div>

                  {/* Child Pages */}
                  {page.children.length > 0 && (
                    <div className="border-t border-gray-100">
                      {page.children.map((child, index) => (
                        <div
                          key={child.id}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 pl-8 ${
                            index !== page.children.length - 1 ? "border-b border-gray-100" : ""
                          }`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <div className="p-1.5 rounded-lg bg-gray-100">
                              <FileText className="h-4 w-4 text-gray-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium text-gray-700 truncate">
                                  {child.title}
                                </h4>
                                {child.published ? (
                                  <span className="flex-shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                                    <Eye className="h-3 w-3" />
                                  </span>
                                ) : (
                                  <span className="flex-shrink-0 rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
                                    <EyeOff className="h-3 w-3" />
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          {!hanyaLihat && (
                          <Link href={`/admin/pages/${child.id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
