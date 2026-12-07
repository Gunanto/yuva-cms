"use client";

import {
  Button,
  Card,
  CardContent,
  Input,
  Label,
  RichTextEditor,
  Select,
  Switch,
} from "@/components/ui";
import { AboutSettingsFormData, aboutSettingsSchema } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface AboutFormProps {
  initialData: AboutSettingsFormData;
}

export function AboutForm({ initialData }: AboutFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AboutSettingsFormData>({
    resolver: zodResolver(aboutSettingsSchema),
    defaultValues: initialData,
  });

  const aboutVisible = watch("aboutVisible");
  const aboutContent = watch("aboutContent");
  const aboutImagePosition = watch("aboutImagePosition");

  const onSubmit = async (data: AboutSettingsFormData) => {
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">
                Visibilitas Bagian Tentang
              </h3>
              <p className="text-sm text-gray-500">
                Tampilkan atau sembunyikan bagian ini di beranda
              </p>
            </div>
            <Switch
              checked={aboutVisible}
              onChange={(e) => setValue("aboutVisible", e.target.checked)}
            />
          </div>

          <div>
            <Label htmlFor="aboutTitle">Judul</Label>
            <Input
              id="aboutTitle"
              {...register("aboutTitle")}
              placeholder="Tentang"
            />
          </div>

          <div>
            <Label>Konten</Label>
            <RichTextEditor
              content={aboutContent || ""}
              onChange={(value) => setValue("aboutContent", value)}
              placeholder="Konten bagian Tentang..."
            />
          </div>

          <div>
            <Label htmlFor="aboutImage">URL Gambar</Label>
            <Input
              id="aboutImage"
              {...register("aboutImage")}
              placeholder="https://example.com/image.jpg"
            />
            <p className="mt-1 text-xs text-gray-500">
              Gambar yang ditampilkan di bagian ini (opsional)
            </p>
          </div>

          <div>
            <Label htmlFor="aboutImagePosition">Posisi Gambar</Label>
            <Select
              id="aboutImagePosition"
              value={aboutImagePosition || "right"}
              onChange={(e) =>
                setValue(
                  "aboutImagePosition",
                  e.target.value as "left" | "right"
                )
              }
            >
              <option value="right">Di kanan</option>
              <option value="left">Di kiri</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-medium text-gray-900 pb-2 border-b">
            Tombol (Opsional)
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="aboutBtnText">Teks Tombol</Label>
              <Input
                id="aboutBtnText"
                {...register("aboutBtnText")}
                placeholder="Informasi Lebih Lanjut"
              />
            </div>
            <div>
              <Label htmlFor="aboutBtnLink">Tautan Tombol</Label>
              <Input
                id="aboutBtnLink"
                {...register("aboutBtnLink")}
                placeholder="/tentang"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        {success && (
          <span className="text-sm text-green-600">Pengaturan tersimpan!</span>
        )}
        <Button type="submit" disabled={loading}>
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Menyimpan..." : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
