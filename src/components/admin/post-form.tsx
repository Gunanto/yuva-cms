"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Input, Textarea, Label, Switch, Card, CardContent, RichTextEditor } from "@/components/ui";
import { SEOFields } from "./seo-fields";
import { ImageUploadField } from "./image-upload-field";
import { ContentAnalysis } from "./content-analysis";
import { postSchema, PostFormData } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { Trash2 } from "lucide-react";

interface PostFormProps {
  initialData?: PostFormData & { id?: string };
  isEditing?: boolean;
}

export function PostForm({ initialData, isEditing }: PostFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: initialData || {
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      coverImage: "",
      published: false,
      metaTitle: "",
      metaDescription: "",
      metaKeywords: "",
      ogImage: "",
    },
  });

  const title = watch("title");
  const content = watch("content");
  const excerpt = watch("excerpt");
  const published = watch("published");

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setValue("title", newTitle);
    if (!isEditing) {
      setValue("slug", slugify(newTitle));
    }
  };

  const onSubmit = async (data: PostFormData) => {
    setLoading(true);
    try {
      const url = isEditing ? `/api/posts/${initialData?.id}` : "/api/posts";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to save post");

      router.push("/admin/posts");
      router.refresh();
    } catch (error) {
      console.error("Error saving post:", error);
      alert("Artikel gagal disimpan");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Apakah Anda yakin ingin menghapus artikel ini?")) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/posts/${initialData?.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete post");

      router.push("/admin/posts");
      router.refresh();
    } catch (error) {
      console.error("Error deleting post:", error);
      alert("Artikel gagal dihapus");
    } finally {
      setDeleting(false);
    }
  };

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
              placeholder="Judul artikel"
            />
          </div>

          <div>
            <Label htmlFor="slug">URL Slug</Label>
            <Input
              id="slug"
              {...register("slug")}
              error={errors.slug?.message}
              placeholder="yazi-basligi"
            />
          </div>

          <div>
            <Label htmlFor="excerpt">Ringkasan</Label>
            <Textarea
              id="excerpt"
              {...register("excerpt")}
              placeholder="Deskripsi singkat (opsional)"
              className="min-h-[80px]"
            />
          </div>

          <div>
            <Label>Konten</Label>
            <RichTextEditor
              content={content}
              onChange={(value) => setValue("content", value)}
              placeholder="Konten artikel..."
              error={errors.content?.message}
            />
          </div>

          {/* Content Analysis */}
          <ContentAnalysis
            content={content}
            title={title}
            excerpt={excerpt}
          />

          <ImageUploadField
            id="coverImage"
            label="Gambar Sampul"
            value={watch("coverImage")}
            onChange={(value) => setValue("coverImage", value, { shouldDirty: true })}
          />

          <div className="flex items-center gap-2">
            <Switch
              checked={published}
              onChange={(e) => setValue("published", e.target.checked)}
              label="Terbitkan"
            />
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
            onClick={() => router.push("/admin/posts")}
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
