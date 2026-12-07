import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { FAQForm } from "@/components/admin/faq-form";

interface EditFAQPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditFAQPage({ params }: EditFAQPageProps) {
  const { id } = await params;

  const faq = await db.fAQ.findUnique({
    where: { id },
  });

  if (!faq) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Ubah Pertanyaan</h1>
      <FAQForm
        initialData={{
          id: faq.id,
          question: faq.question,
          answer: faq.answer,
          order: faq.order,
          published: faq.published,
        }}
        isEditing
      />
    </div>
  );
}
