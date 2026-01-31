"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Input, Textarea, Label, Switch, Card, CardContent, CardHeader, CardTitle, RichTextEditor, Select } from "@/components/ui";
import { SEOFields } from "./seo-fields";
import { serviceSchema, ServiceFormData } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { Trash2, FolderTree } from "lucide-react";

interface ParentService {
  id: string;
  title: string;
}

interface ServiceFormProps {
  initialData?: ServiceFormData & { id?: string };
  isEditing?: boolean;
  parentServices?: ParentService[];
}

export function ServiceForm({ initialData, isEditing, parentServices = [] }: ServiceFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: initialData || {
      title: "",
      slug: "",
      description: "",
      content: "",
      icon: "",
      coverImage: "",
      order: 0,
      published: true,
      showInNav: true,
      parentId: null,
      metaTitle: "",
      metaDescription: "",
      metaKeywords: "",
      ogImage: "",
    },
  });

  const title = watch("title");
  const content = watch("content");
  const published = watch("published");
  const showInNav = watch("showInNav");

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setValue("title", newTitle);
    if (!isEditing) {
      setValue("slug", slugify(newTitle));
    }
  };

  const onSubmit = async (data: ServiceFormData) => {
    setLoading(true);
    try {
      const url = isEditing ? `/api/services/${initialData?.id}` : "/api/services";
      const method = isEditing ? "PUT" : "POST";

      // Convert empty parentId to null
      const submitData = {
        ...data,
        parentId: data.parentId || null,
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) throw new Error("Failed to save service");

      router.push("/admin/services");
      router.refresh();
    } catch (error) {
      console.error("Error saving service:", error);
      alert("Sayfa kaydedilemedi");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Bu sayfayı silmek istediğinizden emin misiniz?")) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/services/${initialData?.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete service");

      router.push("/admin/services");
      router.refresh();
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("Sayfa silinemedi");
    } finally {
      setDeleting(false);
    }
  };

  // Filter out current service from parent options (can't be parent of itself)
  const availableParents = parentServices.filter(p => p.id !== initialData?.id);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label htmlFor="title">Başlık</Label>
            <Input
              id="title"
              {...register("title")}
              onChange={handleTitleChange}
              value={title}
              error={errors.title?.message}
              placeholder="Sayfa başlığı"
            />
          </div>

          <div>
            <Label htmlFor="slug">URL Slug</Label>
            <Input
              id="slug"
              {...register("slug")}
              error={errors.slug?.message}
              placeholder="sayfa-basligi"
            />
          </div>

          <div>
            <Label htmlFor="description">Kısa Açıklama</Label>
            <Textarea
              id="description"
              {...register("description")}
              error={errors.description?.message}
              placeholder="Sayfa hakkında kısa açıklama"
              className="min-h-[80px]"
            />
          </div>

          <div>
            <Label>Detaylı İçerik</Label>
            <RichTextEditor
              content={content}
              onChange={(value) => setValue("content", value)}
              placeholder="Sayfa detayları..."
              error={errors.content?.message}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="icon">İkon (Lucide icon adı)</Label>
              <Input
                id="icon"
                {...register("icon")}
                placeholder="stethoscope"
              />
            </div>
            <div>
              <Label htmlFor="order">Sıralama</Label>
              <Input
                id="order"
                type="number"
                {...register("order", { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="coverImage">Kapak Görseli URL</Label>
            <Input
              id="coverImage"
              {...register("coverImage")}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="flex items-center gap-6">
            <Switch
              checked={published}
              onChange={(e) => setValue("published", e.target.checked)}
              label="Yayınla"
            />
            <Switch
              checked={showInNav}
              onChange={(e) => setValue("showInNav", e.target.checked)}
              label="Menüde Göster"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderTree className="h-5 w-5" />
            Sayfa Hiyerarşisi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="parentId">Üst Sayfa (Kategori)</Label>
            <Select
              id="parentId"
              {...register("parentId")}
            >
              <option value="">Ana Sayfa (Üst Kategori)</option>
              {availableParents.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.title}
                </option>
              ))}
            </Select>
            <p className="mt-1 text-xs text-gray-500">
              Boş bırakılırsa bu sayfa ana menüde görünür. Bir üst sayfa seçilirse alt sayfa olarak görünür.
            </p>
          </div>
        </CardContent>
      </Card>

      <SEOFields register={register} watch={watch} errors={errors} />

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
              {deleting ? "Siliniyor..." : "Sil"}
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/services")}
          >
            İptal
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Kaydediliyor..." : isEditing ? "Güncelle" : "Oluştur"}
          </Button>
        </div>
      </div>
    </form>
  );
}
