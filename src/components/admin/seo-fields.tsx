"use client";

import { UseFormRegister, UseFormWatch, UseFormSetValue, FieldErrors } from "react-hook-form";
import { ImageUploadField } from "./image-upload-field";
import { Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SEOFieldsProps {
  register: UseFormRegister<any>;
  watch: UseFormWatch<any>;
  setValue: UseFormSetValue<any>;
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
      {isOverRecommended && !isOverMax && " (melebihi rekomendasi)"}
      {isOverMax && " (terlalu panjang!)"}
    </span>
  );
}

export function SEOFields({ register, watch, setValue, errors }: SEOFieldsProps) {
  const metaTitle = watch("metaTitle") || "";
  const metaDescription = watch("metaDescription") || "";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Pengaturan SEO
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <Label htmlFor="metaTitle">Meta Judul</Label>
            <CharacterCount current={metaTitle.length} recommended={60} max={70} />
          </div>
          <Input
            id="metaTitle"
            {...register("metaTitle")}
            placeholder="Judul halaman (akan tampil di Google)"
          />
          <p className="mt-1 text-xs text-gray-500">
            Jika dikosongkan, judul halaman akan digunakan. Disarankan: 50-60 karakter
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <Label htmlFor="metaDescription">Meta Deskripsi</Label>
            <CharacterCount current={metaDescription.length} recommended={160} max={200} />
          </div>
          <Textarea
            id="metaDescription"
            {...register("metaDescription")}
            placeholder="Deskripsi halaman (akan tampil di hasil pencarian Google)"
            className="min-h-[80px]"
          />
          <p className="mt-1 text-xs text-gray-500">
            Disarankan: 150-160 karakter
          </p>
        </div>

        <div>
          <Label htmlFor="metaKeywords">Kata Kunci</Label>
          <Input
            id="metaKeywords"
            {...register("metaKeywords")}
            placeholder="pendidikan, sekolah, ppdb (pisahkan dengan koma)"
          />
        </div>

        <ImageUploadField
          id="ogImage"
          label="Gambar Media Sosial (OG Image)"
          value={watch("ogImage")}
          onChange={(value) => setValue("ogImage", value, { shouldDirty: true })}
          helpText="Gambar yang tampil saat dibagikan di media sosial. Disarankan: 1200x630px"
        />
      </CardContent>
    </Card>
  );
}
