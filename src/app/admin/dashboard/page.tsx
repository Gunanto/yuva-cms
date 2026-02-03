import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { FileText, FileStack, Eye } from "lucide-react";

export default async function DashboardPage() {
  const [postsCount, pagesCount, publishedPostsCount] = await Promise.all([
    db.post.count(),
    db.page.count(),
    db.post.count({ where: { published: true } }),
  ]);

  const stats = [
    {
      name: "Toplam Yazı",
      value: postsCount,
      icon: FileText,
      color: "bg-blue-500",
    },
    {
      name: "Yayınlanan Yazı",
      value: publishedPostsCount,
      icon: Eye,
      color: "bg-green-500",
    },
    {
      name: "Sayfalar",
      value: pagesCount,
      icon: FileStack,
      color: "bg-purple-500",
    },
  ];

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Kontrol Paneli</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                {stat.name}
              </CardTitle>
              <div className={`rounded-md p-2 ${stat.color}`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
