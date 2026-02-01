"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Textarea, Label, Card, CardContent, Switch } from "@/components/ui";
import { heroSettingsSchema, HeroSettingsFormData } from "@/lib/validations";
import { Save } from "lucide-react";

interface HeroFormProps {
  initialData: HeroSettingsFormData;
}

export function HeroForm({ initialData }: HeroFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<HeroSettingsFormData>({
    resolver: zodResolver(heroSettingsSchema),
    defaultValues: initialData,
  });

  const heroVisible = watch("heroVisible");

  const onSubmit = async (data: HeroSettingsFormData) => {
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
      alert("Ayarlar kaydedilemedi");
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
              <h3 className="font-medium text-gray-900">Hero Bölümü Görünürlüğü</h3>
              <p className="text-sm text-gray-500">
                Bu bölümü ana sayfada göster veya gizle
              </p>
            </div>
            <Switch
              checked={heroVisible}
              onChange={(e) => setValue("heroVisible", e.target.checked)}
            />
          </div>

          <div>
            <Label htmlFor="heroTitle">Başlık</Label>
            <Input
              id="heroTitle"
              {...register("heroTitle")}
              placeholder="Web Sitemize Hoş Geldiniz"
            />
            <p className="mt-1 text-xs text-gray-500">
              Ana başlık metni. Vurgulanan kelime ayrı ayarlanır.
            </p>
          </div>

          <div>
            <Label htmlFor="heroHighlightedWord">Vurgulanan Kelime</Label>
            <Input
              id="heroHighlightedWord"
              {...register("heroHighlightedWord")}
              placeholder="Hoş Geldiniz"
            />
            <p className="mt-1 text-xs text-gray-500">
              Bu kelime vurgu renginde görünecek
            </p>
          </div>

          <div>
            <Label htmlFor="heroSubtitle">Alt Başlık</Label>
            <Textarea
              id="heroSubtitle"
              {...register("heroSubtitle")}
              placeholder="İhtiyaçlarınıza özel profesyonel hizmetler."
              className="min-h-[100px]"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-medium text-gray-900 pb-2 border-b">Birincil Buton</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="heroPrimaryBtnText">Buton Metni</Label>
              <Input
                id="heroPrimaryBtnText"
                {...register("heroPrimaryBtnText")}
                placeholder="Başlayın"
              />
            </div>
            <div>
              <Label htmlFor="heroPrimaryBtnLink">Buton Linki</Label>
              <Input
                id="heroPrimaryBtnLink"
                {...register("heroPrimaryBtnLink")}
                placeholder="/iletisim"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-medium text-gray-900 pb-2 border-b">İkincil Buton</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="heroSecondaryBtnText">Buton Metni</Label>
              <Input
                id="heroSecondaryBtnText"
                {...register("heroSecondaryBtnText")}
                placeholder="Hakkımızda"
              />
            </div>
            <div>
              <Label htmlFor="heroSecondaryBtnLink">Buton Linki</Label>
              <Input
                id="heroSecondaryBtnLink"
                {...register("heroSecondaryBtnLink")}
                placeholder="/hakkimizda"
              />
            </div>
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
