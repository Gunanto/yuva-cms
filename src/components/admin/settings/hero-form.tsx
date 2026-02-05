"use client";

import {
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Switch,
  Textarea,
} from "@/components/ui";
import { HeroSettingsFormData, heroSettingsSchema } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Image as ImageIcon, Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
              <h3 className="font-medium text-gray-900">
                Hero Bölümü Görünürlüğü
              </h3>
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
          <h3 className="font-medium text-gray-900 pb-2 border-b">
            Birincil Buton
          </h3>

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
          <h3 className="font-medium text-gray-900 pb-2 border-b">
            İkincil Buton
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="heroSecondaryBtnText">Buton Metni</Label>
              <Input
                id="heroSecondaryBtnText"
                {...register("heroSecondaryBtnText")}
                placeholder="Hakkımda"
              />
            </div>
            <div>
              <Label htmlFor="heroSecondaryBtnLink">Buton Linki</Label>
              <Input
                id="heroSecondaryBtnLink"
                {...register("heroSecondaryBtnLink")}
                placeholder="/hakkimda"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b">
            <ImageIcon className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Hero Görseli</h3>
          </div>

          <div>
            <Label htmlFor="heroImage">Görsel URL</Label>
            <Input
              id="heroImage"
              {...register("heroImage")}
              placeholder="https://example.com/hero-image.jpg"
            />
            <p className="mt-1 text-xs text-gray-500">
              Hero bölümünde gösterilecek ana görsel
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-medium text-gray-900 pb-2 border-b">
            İstatistikler
          </h3>
          <p className="text-sm text-gray-500 -mt-2">
            Hero bölümünde gösterilecek istatistik kartları
          </p>

          {/* Info box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
            <p className="text-sm text-blue-700">
              <strong>İpucu:</strong> Bir istatistiği gizlemek için değerini{" "}
              <strong>0</strong> olarak ayarlayın. Değer 0 olduğunda ilgili kart
              ana sayfada gösterilmeyecektir.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="heroStatsYears">Yıl Deneyim</Label>
              <Input
                id="heroStatsYears"
                type="number"
                min="0"
                {...register("heroStatsYears", { valueAsNumber: true })}
                placeholder="15"
              />
              <p className="mt-1 text-xs text-gray-500">
                Örn: 15 → &quot;15+ Yıl Deneyim&quot; | 0 = Gizle
              </p>
            </div>
            <div>
              <Label htmlFor="heroStatsPatients">Hasta Sayısı</Label>
              <Input
                id="heroStatsPatients"
                type="number"
                min="0"
                {...register("heroStatsPatients", { valueAsNumber: true })}
                placeholder="5000"
              />
              <p className="mt-1 text-xs text-gray-500">
                Örn: 5000 → &quot;5000+ Mutlu Hasta&quot; | 0 = Gizle
              </p>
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
