import Link from "next/link";
import { db } from "@/lib/db";
import { Button, Card } from "@/components/ui";
import { Plus } from "lucide-react";
import { FAQListManager } from "@/components/admin/faq-list-manager";

export default async function FAQsPage() {
  const faqs = await db.fAQ.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Sık Sorulan Sorular</h1>
        <Link href="/admin/faqs/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Soru
          </Button>
        </Link>
      </div>

      {faqs.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">Henüz soru bulunmuyor.</p>
          <Link href="/admin/faqs/new" className="mt-4 inline-block">
            <Button variant="outline">İlk soruyu ekleyin</Button>
          </Link>
        </Card>
      ) : (
        <FAQListManager initialFaqs={faqs} />
      )}
    </div>
  );
}
