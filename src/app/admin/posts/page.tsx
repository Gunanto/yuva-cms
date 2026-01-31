import Link from "next/link";
import { db } from "@/lib/db";
import { Button, Card } from "@/components/ui";
import { Plus, Edit, Eye, EyeOff } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function PostsPage() {
  const posts = await db.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Blog Yazıları</h1>
        <Link href="/admin/posts/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Yazı
          </Button>
        </Link>
      </div>

      {posts.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">Henüz yazı bulunmuyor.</p>
          <Link href="/admin/posts/new" className="mt-4 inline-block">
            <Button variant="outline">İlk yazınızı oluşturun</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-gray-900">{post.title}</h2>
                    {post.published ? (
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
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    {post.author.name} • {formatDate(post.createdAt)}
                  </p>
                </div>
                <Link href={`/admin/posts/${post.id}`}>
                  <Button variant="outline" size="sm">
                    <Edit className="mr-1 h-4 w-4" />
                    Düzenle
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
