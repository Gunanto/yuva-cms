"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { settingsSchema, SettingsFormData } from "@/lib/validations";
import { Save, Palette, Image } from "lucide-react";

interface SettingsFormProps {
  initialData?: SettingsFormData;
}

export function SettingsForm({ initialData }: SettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: initialData || {
      siteName: "",
      siteDescription: "",
      contactEmail: "",
      contactPhone: "",
      address: "",
      logo: "",
      logoDark: "",
      favicon: "",
      primaryColor: "#efdbea",
      secondaryColor: "#d4a5c9",
      accentColor: "#c77dba",
    },
  });

  const primaryColor = watch("primaryColor");
  const secondaryColor = watch("secondaryColor");
  const accentColor = watch("accentColor");
  const logo = watch("logo");

  const onSubmit = async (data: SettingsFormData) => {
    setLoading(true);
    setSuccess(false);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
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
      alert("Ayarlar kaydedilemedi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Genel Ayarlar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="siteName">Site Adı</Label>
            <Input
              id="siteName"
              {...register("siteName")}
              error={errors.siteName?.message}
              placeholder="Dr. Sunal Dermatoloji"
            />
          </div>

          <div>
            <Label htmlFor="siteDescription">Site Açıklaması</Label>
            <Textarea
              id="siteDescription"
              {...register("siteDescription")}
              placeholder="Site hakkında kısa açıklama (SEO için)"
              className="min-h-[80px]"
            />
          </div>
        </CardContent>
      </Card>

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
              Önerilen boyut: 200x60px (PNG veya SVG)
            </p>
            {logo && (
              <div className="mt-2 p-4 bg-gray-100 rounded-lg inline-block">
                <img src={logo} alt="Logo önizleme" className="h-12 object-contain" />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="logoDark">Logo (Koyu Tema)</Label>
            <Input
              id="logoDark"
              {...register("logoDark")}
              placeholder="https://example.com/logo-dark.png"
            />
            <p className="mt-1 text-xs text-gray-500">
              Koyu arka plan için alternatif logo (isteğe bağlı)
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
              Tarayıcı sekmesinde görünen simge (32x32px)
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Marka Renkleri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="primaryColor">Ana Renk</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  id="primaryColorPicker"
                  value={primaryColor}
                  onChange={(e) => {
                    const input = document.getElementById("primaryColor") as HTMLInputElement;
                    if (input) input.value = e.target.value;
                  }}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <Input
                  id="primaryColor"
                  {...register("primaryColor")}
                  placeholder="#efdbea"
                  className="flex-1"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Arka plan, vurgular için</p>
            </div>

            <div>
              <Label htmlFor="secondaryColor">İkincil Renk</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  id="secondaryColorPicker"
                  value={secondaryColor}
                  onChange={(e) => {
                    const input = document.getElementById("secondaryColor") as HTMLInputElement;
                    if (input) input.value = e.target.value;
                  }}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <Input
                  id="secondaryColor"
                  {...register("secondaryColor")}
                  placeholder="#d4a5c9"
                  className="flex-1"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Hover durumları için</p>
            </div>

            <div>
              <Label htmlFor="accentColor">Vurgu Rengi</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  id="accentColorPicker"
                  value={accentColor}
                  onChange={(e) => {
                    const input = document.getElementById("accentColor") as HTMLInputElement;
                    if (input) input.value = e.target.value;
                  }}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <Input
                  id="accentColor"
                  {...register("accentColor")}
                  placeholder="#c77dba"
                  className="flex-1"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Butonlar, linkler için</p>
            </div>
          </div>

          {/* Color Preview */}
          <div className="mt-4 p-4 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-700 mb-3">Önizleme</p>
            <div className="flex items-center gap-4">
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
              <div className="flex-1">
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                  style={{ backgroundColor: accentColor }}
                >
                  Örnek Buton
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>İletişim Bilgileri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="contactEmail">E-posta</Label>
            <Input
              id="contactEmail"
              type="email"
              {...register("contactEmail")}
              error={errors.contactEmail?.message}
              placeholder="info@example.com"
            />
          </div>

          <div>
            <Label htmlFor="contactPhone">Telefon</Label>
            <Input
              id="contactPhone"
              {...register("contactPhone")}
              placeholder="+90 555 555 5555"
            />
          </div>

          <div>
            <Label htmlFor="address">Adres</Label>
            <Textarea
              id="address"
              {...register("address")}
              placeholder="Klinik adresi"
              className="min-h-[80px]"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        {success && (
          <span className="text-sm text-green-600">Ayarlar kaydedildi!</span>
        )}
        <Button type="submit" disabled={loading}>
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Kaydediliyor..." : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
