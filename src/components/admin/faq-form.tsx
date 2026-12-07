"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Input, Label, Switch, Card, CardContent, RichTextEditor } from "@/components/ui";
import { faqSchema, FAQFormData } from "@/lib/validations";
import { Trash2 } from "lucide-react";

interface FAQFormProps {
  initialData?: FAQFormData & { id?: string };
  isEditing?: boolean;
}

export function FAQForm({ initialData, isEditing }: FAQFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FAQFormData>({
    resolver: zodResolver(faqSchema),
    defaultValues: initialData || {
      question: "",
      answer: "",
      order: 0,
      published: true,
    },
  });

  const answer = watch("answer");
  const published = watch("published");

  const onSubmit = async (data: FAQFormData) => {
    setLoading(true);
    try {
      const url = isEditing ? `/api/faqs/${initialData?.id}` : "/api/faqs";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to save FAQ");

      router.push("/admin/faqs");
      router.refresh();
    } catch (error) {
      console.error("Error saving FAQ:", error);
      alert("FAQ gagal disimpan");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Apakah Anda yakin ingin menghapus pertanyaan ini?")) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/faqs/${initialData?.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete FAQ");

      router.push("/admin/faqs");
      router.refresh();
    } catch (error) {
      console.error("Error deleting FAQ:", error);
      alert("FAQ gagal dihapus");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-3xl">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label htmlFor="question">Pertanyaan</Label>
            <Input
              id="question"
              {...register("question")}
              error={errors.question?.message}
              placeholder="Pertanyaan yang sering diajukan..."
            />
          </div>

          <div>
            <Label>Jawaban</Label>
            <RichTextEditor
              content={answer}
              onChange={(value) => setValue("answer", value)}
              placeholder="Jawaban pertanyaan..."
              error={errors.answer?.message}
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              checked={published}
              onChange={(e) => setValue("published", e.target.checked)}
              label="Terbitkan"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div>
          {isEditing && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {deleting ? "Menghapus..." : "Hapus"}
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/faqs")}
          >
            Batal
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Menyimpan..." : isEditing ? "Perbarui" : "Buat"}
          </Button>
        </div>
      </div>
    </form>
  );
}
