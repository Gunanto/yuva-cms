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

      if (!response.ok) throw new Error("Failed to save page");

      router.push("/admin/pages");
      router.refresh();
    } catch (error) {
      console.error("Error saving page:", error);
      alert("Failed to save page");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this page?")) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/pages/${initialData?.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete page");

      router.push("/admin/pages");
      router.refresh();
    } catch (error) {
      console.error("Error deleting page:", error);
      alert("Failed to delete page");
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
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...register("title")}
              onChange={handleTitleChange}
              value={title}
              error={errors.title?.message}
              placeholder="Page title"
            />
          </div>

          <div>
            <Label htmlFor="slug">URL Slug</Label>
            <Input
              id="slug"
              {...register("slug")}
              error={errors.slug?.message}
              placeholder="page-title"
            />
          </div>

          <div>
            <Label htmlFor="description">Short Description</Label>
            <Textarea
              id="description"
              {...register("description")}
              error={errors.description?.message}
              placeholder="Brief description of the page"
              className="min-h-[80px]"
            />
          </div>

          <div>
            <Label>Content</Label>
            <RichTextEditor
              content={content}
              onChange={(value) => setValue("content", value)}
              placeholder="Page content..."
              error={errors.content?.message}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="icon">Icon (Lucide icon name)</Label>
              <Input
                id="icon"
                {...register("icon")}
                placeholder="file-text"
              />
            </div>
            <div>
              <Label htmlFor="order">Order</Label>
              <Input
                id="order"
                type="number"
                {...register("order", { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="coverImage">Cover Image URL</Label>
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
              label="Published"
            />
            <Switch
              checked={showInNav}
              onChange={(e) => setValue("showInNav", e.target.checked)}
              label="Show in Navigation"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderTree className="h-5 w-5" />
            Page Hierarchy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="parentId">Parent Page</Label>
            <Select id="parentId" {...register("parentId")}>
              <option value="">No Parent (Top Level)</option>
              {availableParents.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.title}
                </option>
              ))}
            </Select>
            <p className="mt-1 text-xs text-gray-500">
              Leave empty for top-level pages. Select a parent to create a subpage.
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
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/pages")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : isEditing ? "Update" : "Create"}
          </Button>
        </div>
      </div>
    </form>
  );
}
