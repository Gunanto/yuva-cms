"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { generalSettingsSchema, GeneralSettingsFormData } from "@/lib/validations";
import { Save, Globe, FileText } from "lucide-react";

interface GeneralSettingsFormProps {
  initialData: GeneralSettingsFormData;
}

export function GeneralSettingsForm({ initialData }: GeneralSettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GeneralSettingsFormData>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: initialData,
  });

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
      alert("Ayarlar kaydedilemedi");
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
            Site Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="siteName">Site Adı</Label>
            <Input
              id="siteName"
              {...register("siteName")}
              error={errors.siteName?.message}
              placeholder="Web Sitem"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              Sitenizin başlık çubuğunda ve logoda görünecek isim
            </p>
          </div>

          <div>
            <Label htmlFor="siteDescription">Site Açıklaması</Label>
            <Textarea
              id="siteDescription"
              {...register("siteDescription")}
              placeholder="Site hakkında kısa açıklama (SEO için)"
              className="min-h-[120px]"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              Bu açıklama arama motorlarında sitenizin altında görünecektir
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            SEO Önizlemesi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-blue-600 truncate">example.com</p>
            <p className="text-lg text-blue-800 font-medium mt-1">
              {initialData.siteName || "Site Adı"}
            </p>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {initialData.siteDescription || "Site açıklaması burada görünecek..."}
            </p>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Bu, sitenizin Google arama sonuçlarında nasıl görüneceğinin bir örneğidir
          </p>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        {success && (
          <span className="text-sm text-green-600 flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Ayarlar kaydedildi!
          </span>
        )}
        <Button type="submit" disabled={loading}>
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Kaydediliyor..." : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
