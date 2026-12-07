"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Button,
  Input,
  Textarea,
  Label,
  Switch,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  RichTextEditor,
  Select,
} from "@/components/ui";
import { SEOFields } from "./seo-fields";
import { ImageUploadField } from "./image-upload-field";
import { pageSchema, PageFormData } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { Trash2, FolderTree } from "lucide-react";

interface ParentPage {
  id: string;
  title: string;
}

interface PageFormProps {
  initialData?: PageFormData & { id?: string };
  isEditing?: boolean;
  parentPages?: ParentPage[];
}

export function PageForm({
  initialData,
  isEditing,
  parentPages = [],
}: PageFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PageFormData>({
    resolver: zodResolver(pageSchema),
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

  const onSubmit = async (data: PageFormData) => {
    setLoading(true);
    try {
      const url = isEditing
        ? `/api/pages/${initialData?.id}`
        : "/api/pages";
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

      if (!response.ok) throw new Error("Halaman gagal disimpan");

      router.push("/admin/pages");
      router.refresh();
    } catch (error) {
      console.error("Error saving page:", error);
      alert("Halaman gagal disimpan");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Apakah Anda yakin ingin menghapus halaman ini?")) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/pages/${initialData?.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Halaman gagal dihapus");

      router.push("/admin/pages");
      router.refresh();
    } catch (error) {
      console.error("Error deleting page:", error);
      alert("Halaman gagal dihapus");
    } finally {
      setDeleting(false);
    }
  };

  // Filter out current page from parent options (can't be parent of itself)
  const availableParents = parentPages.filter(
    (p) => p.id !== initialData?.id,
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label htmlFor="title">Judul</Label>
            <Input
              id="title"
              {...register("title")}
              onChange={handleTitleChange}
              value={title}
              error={errors.title?.message}
              placeholder="Judul halaman"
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
            <Label htmlFor="description">Deskripsi Singkat</Label>
            <Textarea
              id="description"
              {...register("description")}
              error={errors.description?.message}
              placeholder="Deskripsi singkat tentang halaman"
              className="min-h-[80px]"
            />
          </div>

          <div>
            <Label>Konten</Label>
            <RichTextEditor
              content={content}
              onChange={(value) => setValue("content", value)}
              placeholder="Konten halaman..."
              error={errors.content?.message}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="icon">Ikon (nama ikon Lucide)</Label>
              <Input
                id="icon"
                {...register("icon")}
                placeholder="file-text"
              />
            </div>
            <div>
              <Label htmlFor="order">Urutan</Label>
              <Input
                id="order"
                type="number"
                {...register("order", { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
          </div>

          <ImageUploadField
            id="coverImage"
            label="Gambar Sampul"
            value={watch("coverImage")}
            onChange={(value) => setValue("coverImage", value, { shouldDirty: true })}
          />

          <div className="flex items-center gap-6">
            <Switch
              checked={published}
              onChange={(e) => setValue("published", e.target.checked)}
              label="Terbitkan"
            />
            <Switch
              checked={showInNav}
              onChange={(e) => setValue("showInNav", e.target.checked)}
              label="Tampilkan di Navigasi"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderTree className="h-5 w-5" />
            Hierarki Halaman
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="parentId">Halaman Induk</Label>
            <Select id="parentId" {...register("parentId")}>
              <option value="">Tidak Ada Halaman Induk (Tingkat Atas)</option>
              {availableParents.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.title}
                </option>
              ))}
            </Select>
            <p className="mt-1 text-xs text-gray-500">
              Kosongkan untuk halaman tingkat atas. Pilih halaman induk untuk membuat subhalaman.
            </p>
          </div>
        </CardContent>
      </Card>

      <SEOFields register={register} watch={watch} setValue={setValue} errors={errors} />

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
            onClick={() => router.push("/admin/pages")}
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
