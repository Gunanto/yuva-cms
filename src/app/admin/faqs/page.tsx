import Link from "next/link";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isHanyaLihat } from "@/lib/hanya-lihat";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Plus, HelpCircle, Eye, EyeOff, GripVertical } from "lucide-react";
import { FAQListManager } from "@/components/admin/faq-list-manager";

export default async function FAQsPage() {
  const hanyaLihat = isHanyaLihat((await auth())?.user?.role);
  const faqs = await db.fAQ.findMany({
    orderBy: { order: "asc" },
  });

  const publishedCount = faqs.filter((f) => f.published).length;
  const draftCount = faqs.filter((f) => !f.published).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pertanyaan yang Sering Diajukan</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola dan urutkan konten FAQ Anda
          </p>
        </div>
        {!hanyaLihat && (
        <Link href="/admin/faqs/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Pertanyaan Baru
          </Button>
        </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-amber-100">
                <HelpCircle className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{faqs.length}</p>
                <p className="text-sm text-gray-500">Total Pertanyaan</p>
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
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gray-100">
                <EyeOff className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{draftCount}</p>
                <p className="text-sm text-gray-500">Draf</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FAQ List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            Semua Pertanyaan
          </CardTitle>
          {faqs.length > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              <GripVertical className="h-4 w-4 inline mr-1" />
              Seret dan letakkan untuk mengubah urutan
            </p>
          )}
        </CardHeader>
        <CardContent>
          {faqs.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Belum ada pertanyaan.</p>
              {!hanyaLihat && (
              <Link href="/admin/faqs/new">
                <Button variant="outline">Tambahkan pertanyaan pertama</Button>
              </Link>
              )}
            </div>
          ) : (
            <FAQListManager initialFaqs={faqs} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
