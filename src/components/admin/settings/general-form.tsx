"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Textarea, Label, Card, CardContent } from "@/components/ui";
import { generalSettingsSchema, GeneralSettingsFormData } from "@/lib/validations";
import { Save } from "lucide-react";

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <Card>
        <CardContent className="pt-6 space-y-4">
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
              className="min-h-[120px]"
            />
            <p className="mt-1 text-xs text-gray-500">
              Bu açıklama arama motorlarında görünecektir.
            </p>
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
