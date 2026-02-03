"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Input, Label, Card, CardContent } from "@/components/ui";
import { userSchema, userCreateSchema, UserFormData } from "@/lib/validations";
import { Trash2, Eye, EyeOff } from "lucide-react";
import { z } from "zod";

interface UserFormProps {
  initialData?: {
    id?: string;
    email: string;
    name: string;
    role: "SUPER_ADMIN" | "ADMIN" | "EDITOR";
  };
  isEditing?: boolean;
}

const roleLabels = {
  SUPER_ADMIN: "Süper Admin",
  ADMIN: "Admin",
  EDITOR: "Editör",
};

export function UserForm({ initialData, isEditing }: UserFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Use different schema for create vs edit
  const schema = isEditing ? userSchema : userCreateSchema;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: initialData || {
      email: "",
      name: "",
      role: "EDITOR",
      password: "",
    },
  });

  const role = watch("role");

  const onSubmit = async (data: UserFormData) => {
    setLoading(true);
    try {
      const url = isEditing ? `/api/users/${initialData?.id}` : "/api/users";
      const method = isEditing ? "PUT" : "POST";

      // Don't send empty password on edit
      const submitData = { ...data };
      if (isEditing && !submitData.password) {
        delete submitData.password;
      }

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to save user");
      }

      router.push("/admin/users");
      router.refresh();
    } catch (error) {
      console.error("Error saving user:", error);
      alert(error instanceof Error ? error.message : "Kullanıcı kaydedilemedi");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Bu kullanıcıyı silmek istediğinizden emin misiniz?")) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/users/${initialData?.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete user");
      }

      router.push("/admin/users");
      router.refresh();
    } catch (error) {
      console.error("Error deleting user:", error);
      alert(error instanceof Error ? error.message : "Kullanıcı silinemedi");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label htmlFor="name">İsim</Label>
            <Input
              id="name"
              {...register("name")}
              error={errors.name?.message}
              placeholder="Kullanıcı adı"
            />
          </div>

          <div>
            <Label htmlFor="email">E-posta</Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              error={errors.email?.message}
              placeholder="ornek@email.com"
            />
          </div>

          <div>
            <Label htmlFor="password">
              {isEditing ? "Şifre (değiştirmek için doldurun)" : "Şifre"}
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                {...register("password")}
                error={errors.password?.message}
                placeholder={isEditing ? "••••••••" : "En az 6 karakter"}
                className="pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <Label htmlFor="role">Rol</Label>
            <select
              id="role"
              value={role}
              onChange={(e) => setValue("role", e.target.value as "SUPER_ADMIN" | "ADMIN" | "EDITOR")}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
            >
              <option value="EDITOR">{roleLabels.EDITOR}</option>
              <option value="ADMIN">{roleLabels.ADMIN}</option>
              <option value="SUPER_ADMIN">{roleLabels.SUPER_ADMIN}</option>
            </select>
            <p className="mt-1 text-xs text-gray-500">
              {role === "SUPER_ADMIN" && "Tüm yetkilere sahip. Kullanıcı yönetimi yapabilir."}
              {role === "ADMIN" && "İçerik ve ayarları yönetebilir. Kullanıcı ekleyemez."}
              {role === "EDITOR" && "Sadece içerik oluşturabilir ve düzenleyebilir."}
            </p>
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
              {deleting ? "Siliniyor..." : "Sil"}
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/users")}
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
