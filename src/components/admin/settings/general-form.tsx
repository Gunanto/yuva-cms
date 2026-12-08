"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { generalSettingsSchema, GeneralSettingsFormData } from "@/lib/validations";
import { Save, Globe, FileText, Megaphone } from "lucide-react";

interface GeneralSettingsFormProps {
  initialData: GeneralSettingsFormData;
}

export function GeneralSettingsForm({ initialData }: GeneralSettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GeneralSettingsFormData>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: initialData,
  });

  const runningTextVisible = watch("runningTextVisible");

  const onSubmit = async (data: GeneralSettingsFormData) => {
    setLoading(true);
    setSuccess(false);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to save settings");

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Pengaturan gagal disimpan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Informasi Situs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="siteName">Nama Situs</Label>
            <Input
              id="siteName"
              {...register("siteName")}
              error={errors.siteName?.message}
              placeholder="Situs Saya"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              Nama yang muncul di bilah judul dan logo situs Anda
            </p>
          </div>

          <div>
            <Label htmlFor="siteDescription">Deskripsi Situs</Label>
            <Textarea
              id="siteDescription"
              {...register("siteDescription")}
              placeholder="Deskripsi singkat tentang situs (untuk SEO)"
              className="min-h-[120px]"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              Deskripsi ini akan muncul di bawah situs Anda pada hasil mesin pencari
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            Teks Berjalan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="runningText">Isi Teks Berjalan</Label>
            <Textarea
              id="runningText"
              {...register("runningText")}
              error={errors.runningText?.message}
              placeholder="Contoh: Selamat datang di website resmi sekolah kami"
              className="min-h-[80px]"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              Tulisan yang berjalan di bagian bawah semua halaman situs,
              cocok untuk pengumuman singkat
            </p>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={runningTextVisible}
              onChange={(e) => setValue("runningTextVisible", e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand-accent focus:ring-brand-accent"
            />
            <span className="text-sm text-gray-700">
              Tampilkan teks berjalan di situs
            </span>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Pratinjau SEO
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-blue-600 truncate">example.com</p>
            <p className="text-lg text-blue-800 font-medium mt-1">
              {initialData.siteName || "Nama Situs"}
            </p>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {initialData.siteDescription || "Deskripsi situs akan muncul di sini..."}
            </p>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Ini contoh tampilan situs Anda pada hasil pencarian Google
          </p>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        {success && (
          <span className="text-sm text-green-600 flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Pengaturan tersimpan!
          </span>
        )}
        <Button type="submit" disabled={loading}>
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Menyimpan..." : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
