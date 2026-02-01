import Link from "next/link";
import { db } from "@/lib/db";
import { Button, Card } from "@/components/ui";
import { Plus, Edit, Eye, EyeOff, ChevronRight, FolderOpen, FileText } from "lucide-react";

export default async function PagesListPage() {
  // Get all pages with their children
  const pages = await db.page.findMany({
    where: { parentId: null },
    orderBy: { order: "asc" },
    include: {
      children: {
        orderBy: { order: "asc" },
      },
    },
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Pages</h1>
        <Link href="/admin/pages/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Page
          </Button>
        </Link>
      </div>

      {pages.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No pages found.</p>
          <Link href="/admin/pages/new" className="mt-4 inline-block">
            <Button variant="outline">Create your first page</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {pages.map((page) => (
            <div key={page.id}>
              {/* Parent Page */}
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <FolderOpen className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-semibold text-gray-900">{page.title}</h2>
                        {page.published ? (
                          <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                            <Eye className="h-3 w-3" />
                            Published
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                            <EyeOff className="h-3 w-3" />
                            Draft
                          </span>
                        )}
                        {page.showInNav && (
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                            In Nav
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-1 text-sm text-gray-500">
                        {page.description}
                      </p>
                    </div>
                  </div>
                  <Link href={`/admin/pages/${page.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="mr-1 h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                </div>
              </Card>

              {/* Child Pages */}
              {page.children.length > 0 && (
                <div className="ml-8 mt-2 space-y-2">
                  {page.children.map((child) => (
                    <Card key={child.id} className="p-3 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                          <FileText className="h-4 w-4 text-gray-500" />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium text-gray-900">{child.title}</h3>
                              {child.published ? (
                                <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                                  <Eye className="h-3 w-3" />
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">
                                  <EyeOff className="h-3 w-3" />
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Link href={`/admin/pages/${child.id}`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
