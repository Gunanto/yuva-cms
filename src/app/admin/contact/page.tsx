import { db } from "@/lib/db";
import { ContactSubmissionsList } from "@/components/admin/contact-submissions-list";

export default async function AdminContactPage() {
  const [submissions, stats] = await Promise.all([
    db.contactSubmission.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    db.contactSubmission.groupBy({
      by: ["status"],
      _count: true,
    }),
  ]);

  const statusCounts = {
    NEW: 0,
    READ: 0,
    REPLIED: 0,
    ARCHIVED: 0,
  };

  stats.forEach((stat) => {
    statusCounts[stat.status] = stat._count;
  });

  const totalCount = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">İletişim Formları</h1>
        <p className="mt-1 text-gray-500">
          Ziyaretçilerden gelen iletişim formlarını görüntüleyin ve yönetin
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-2xl font-bold text-gray-900">{totalCount}</div>
          <div className="text-sm text-gray-500">Toplam</div>
        </div>
        <div className="bg-white rounded-xl border border-blue-200 p-4">
          <div className="text-2xl font-bold text-blue-600">{statusCounts.NEW}</div>
          <div className="text-sm text-blue-600">Yeni</div>
        </div>
        <div className="bg-white rounded-xl border border-yellow-200 p-4">
          <div className="text-2xl font-bold text-yellow-600">{statusCounts.READ}</div>
          <div className="text-sm text-yellow-600">Okundu</div>
        </div>
        <div className="bg-white rounded-xl border border-green-200 p-4">
          <div className="text-2xl font-bold text-green-600">{statusCounts.REPLIED}</div>
          <div className="text-sm text-green-600">Yanıtlandı</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-2xl font-bold text-gray-400">{statusCounts.ARCHIVED}</div>
          <div className="text-sm text-gray-400">Arşiv</div>
        </div>
      </div>

      <ContactSubmissionsList initialData={submissions} />
    </div>
  );
}
