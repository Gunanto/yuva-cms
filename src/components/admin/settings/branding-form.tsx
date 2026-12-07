"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { brandingSettingsSchema, BrandingSettingsFormData } from "@/lib/validations";
import { Save, Palette, Image } from "lucide-react";

interface BrandingSettingsFormProps {
  initialData: BrandingSettingsFormData;
}

export function BrandingSettingsForm({ initialData }: BrandingSettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BrandingSettingsFormData>({
    resolver: zodResolver(brandingSettingsSchema),
    defaultValues: initialData,
  });

  const primaryColor = watch("primaryColor");
  const secondaryColor = watch("secondaryColor");
  const accentColor = watch("accentColor");
  const logo = watch("logo");

  const onSubmit = async (data: BrandingSettingsFormData) => {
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
      // Reload to apply new theme
      window.location.reload();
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
            <Image className="h-5 w-5" />
            Logo & Favicon
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="logo">Logo URL</Label>
            <Input
              id="logo"
              {...register("logo")}
              placeholder="https://example.com/logo.png"
            />
            <p className="mt-1 text-xs text-gray-500">
              Ukuran yang disarankan: 200x60px (PNG atau SVG)
            </p>
            {logo && (
              <div className="mt-2 p-4 bg-gray-100 rounded-lg inline-block">
                <img src={logo} alt="Pratinjau logo" className="h-12 object-contain" />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="logoDark">Logo (Tema Gelap)</Label>
            <Input
              id="logoDark"
              {...register("logoDark")}
              placeholder="https://example.com/logo-dark.png"
            />
            <p className="mt-1 text-xs text-gray-500">
              Logo alternatif untuk latar gelap (opsional)
            </p>
          </div>

          <div>
            <Label htmlFor="favicon">Favicon URL</Label>
            <Input
              id="favicon"
              {...register("favicon")}
              placeholder="https://example.com/favicon.ico"
            />
            <p className="mt-1 text-xs text-gray-500">
              Ikon yang muncul di tab peramban (32x32px)
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Warna Merek
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="primaryColor">Warna Utama</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setValue("primaryColor", e.target.value)}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <Input
                  id="primaryColor"
                  {...register("primaryColor")}
                  placeholder="#efdbea"
                  className="flex-1"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Untuk latar dan aksen</p>
            </div>

            <div>
              <Label htmlFor="secondaryColor">Warna Sekunder</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setValue("secondaryColor", e.target.value)}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <Input
                  id="secondaryColor"
                  {...register("secondaryColor")}
                  placeholder="#d4a5c9"
                  className="flex-1"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Untuk status hover</p>
            </div>

            <div>
              <Label htmlFor="accentColor">Warna Aksen</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setValue("accentColor", e.target.value)}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <Input
                  id="accentColor"
                  {...register("accentColor")}
                  placeholder="#c77dba"
                  className="flex-1"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Untuk tombol dan tautan</p>
            </div>
          </div>

          {/* Color Preview */}
          <div className="mt-4 p-4 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-700 mb-3">Pratinjau</p>
            <div className="flex flex-wrap items-center gap-4">
              <div
                className="w-16 h-16 rounded-lg"
                style={{ backgroundColor: primaryColor }}
              />
              <div
                className="w-16 h-16 rounded-lg"
                style={{ backgroundColor: secondaryColor }}
              />
              <div
                className="w-16 h-16 rounded-lg"
                style={{ backgroundColor: accentColor }}
              />
              <div className="flex-1 min-w-[120px]">
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                  style={{ backgroundColor: accentColor }}
                >
                  Contoh Tombol
                </button>
              </div>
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
