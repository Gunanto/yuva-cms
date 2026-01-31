"use client";

import { UseFormRegister, UseFormWatch, FieldErrors } from "react-hook-form";
import { Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SEOFieldsProps {
  register: UseFormRegister<any>;
  watch: UseFormWatch<any>;
  errors: FieldErrors;
}

function CharacterCount({ current, recommended, max }: { current: number; recommended: number; max?: number }) {
  const isOverRecommended = current > recommended;
  const isOverMax = max && current > max;

  return (
    <span className={cn(
      "text-xs",
      isOverMax ? "text-red-500 font-medium" : isOverRecommended ? "text-orange-500" : "text-gray-500"
    )}>
      {current}/{recommended} karakter
      {isOverRecommended && !isOverMax && " (önerilenden fazla)"}
      {isOverMax && " (çok uzun!)"}
    </span>
  );
}

export function SEOFields({ register, watch, errors }: SEOFieldsProps) {
  const metaTitle = watch("metaTitle") || "";
  const metaDescription = watch("metaDescription") || "";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          SEO Ayarları
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <Label htmlFor="metaTitle">Meta Başlık</Label>
            <CharacterCount current={metaTitle.length} recommended={60} max={70} />
          </div>
          <Input
            id="metaTitle"
            {...register("metaTitle")}
            placeholder="Sayfa başlığı (Google'da görünecek)"
          />
          <p className="mt-1 text-xs text-gray-500">
            Boş bırakılırsa sayfa başlığı kullanılır. Önerilen: 50-60 karakter
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <Label htmlFor="metaDescription">Meta Açıklama</Label>
            <CharacterCount current={metaDescription.length} recommended={160} max={200} />
          </div>
          <Textarea
            id="metaDescription"
            {...register("metaDescription")}
            placeholder="Sayfa açıklaması (Google arama sonuçlarında görünecek)"
            className="min-h-[80px]"
          />
          <p className="mt-1 text-xs text-gray-500">
            Önerilen: 150-160 karakter
          </p>
        </div>

        <div>
          <Label htmlFor="metaKeywords">Anahtar Kelimeler</Label>
          <Input
            id="metaKeywords"
            {...register("metaKeywords")}
            placeholder="dermatoloji, cilt bakımı, akne tedavisi (virgülle ayırın)"
          />
        </div>

        <div>
          <Label htmlFor="ogImage">Sosyal Medya Görseli (OG Image)</Label>
          <Input
            id="ogImage"
            {...register("ogImage")}
            placeholder="https://example.com/og-image.jpg"
          />
          <p className="mt-1 text-xs text-gray-500">
            Sosyal medyada paylaşıldığında görünecek görsel. Önerilen: 1200x630px
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
