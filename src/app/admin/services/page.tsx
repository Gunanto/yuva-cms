import Link from "next/link";
import { db } from "@/lib/db";
import { Button, Card } from "@/components/ui";
import { Plus, Edit, Eye, EyeOff, ChevronRight, FolderOpen, FileText } from "lucide-react";

export default async function ServicesPage() {
  // Get all services with their children
  const services = await db.service.findMany({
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
        <h1 className="text-2xl font-bold text-gray-900">Sayfalar</h1>
        <Link href="/admin/services/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sayfa
          </Button>
        </Link>
      </div>

      {services.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">Henüz sayfa bulunmuyor.</p>
          <Link href="/admin/services/new" className="mt-4 inline-block">
            <Button variant="outline">İlk sayfanızı oluşturun</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {services.map((service) => (
            <div key={service.id}>
              {/* Parent Service */}
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <FolderOpen className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-semibold text-gray-900">{service.title}</h2>
                        {service.published ? (
                          <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                            <Eye className="h-3 w-3" />
                            Yayında
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                            <EyeOff className="h-3 w-3" />
                            Taslak
                          </span>
                        )}
                        {service.showInNav && (
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                            Menüde
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-1 text-sm text-gray-500">
                        {service.description}
                      </p>
                    </div>
                  </div>
                  <Link href={`/admin/services/${service.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="mr-1 h-4 w-4" />
                      Düzenle
                    </Button>
                  </Link>
                </div>
              </Card>

              {/* Child Services */}
              {service.children.length > 0 && (
                <div className="ml-8 mt-2 space-y-2">
                  {service.children.map((child) => (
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
                        <Link href={`/admin/services/${child.id}`}>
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
