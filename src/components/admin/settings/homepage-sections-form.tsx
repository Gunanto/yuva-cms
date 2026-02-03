"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Input, Textarea, Label, Card, CardContent, Switch } from "@/components/ui";
import { homepageSectionsSchema, HomepageSectionsFormData } from "@/lib/validations";
import { Save } from "lucide-react";

interface HomepageSectionsFormProps {
  initialData: HomepageSectionsFormData;
}

export function HomepageSectionsForm({ initialData }: HomepageSectionsFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<HomepageSectionsFormData>({
    resolver: zodResolver(homepageSectionsSchema),
    defaultValues: initialData,
  });

  const pagesVisible = watch("pagesVisible");
  const blogVisible = watch("blogVisible");
  const faqVisible = watch("faqVisible");
  const ctaVisible = watch("ctaVisible");

  const onSubmit = async (data: HomepageSectionsFormData) => {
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
      {/* Pages Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">Sayfalar Bölümü</h3>
              <p className="text-sm text-gray-500">Ana sayfada öne çıkan sayfaları göster</p>
            </div>
            <Switch
              checked={pagesVisible}
              onChange={(e) => setValue("pagesVisible", e.target.checked)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="pagesTitle">Başlık</Label>
              <Input
                id="pagesTitle"
                {...register("pagesTitle")}
                placeholder="Hizmetlerimiz"
              />
            </div>
            <div>
              <Label htmlFor="pagesLimit">Gösterilecek Öğe Sayısı</Label>
              <Input
                id="pagesLimit"
                type="number"
                min={1}
                max={12}
                {...register("pagesLimit", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="pagesSubtitle">Alt Başlık</Label>
            <Input
              id="pagesSubtitle"
              {...register("pagesSubtitle")}
              placeholder="Geniş hizmet yelpazemizi keşfedin"
            />
          </div>

          <div>
            <Label htmlFor="pagesReadMoreText">Devamını Oku Metni</Label>
            <Input
              id="pagesReadMoreText"
              {...register("pagesReadMoreText")}
              placeholder="Detaylı Bilgi"
            />
          </div>
        </CardContent>
      </Card>

      {/* Blog Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">Blog Bölümü</h3>
              <p className="text-sm text-gray-500">Ana sayfada blog yazılarını göster</p>
            </div>
            <Switch
              checked={blogVisible}
              onChange={(e) => setValue("blogVisible", e.target.checked)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="blogTitle">Başlık</Label>
              <Input
                id="blogTitle"
                {...register("blogTitle")}
                placeholder="Blog"
              />
            </div>
            <div>
              <Label htmlFor="blogLimit">Gösterilecek Yazı Sayısı</Label>
              <Input
                id="blogLimit"
                type="number"
                min={1}
                max={12}
                {...register("blogLimit", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="blogSubtitle">Alt Başlık</Label>
            <Input
              id="blogSubtitle"
              {...register("blogSubtitle")}
              placeholder="En son haberler ve içgörüler"
            />
          </div>

          <div>
            <Label htmlFor="blogViewAllText">Tümünü Gör Metni</Label>
            <Input
              id="blogViewAllText"
              {...register("blogViewAllText")}
              placeholder="Tüm Yazıları Gör"
            />
          </div>
        </CardContent>
      </Card>

      {/* FAQ Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">SSS Bölümü</h3>
              <p className="text-sm text-gray-500">Sık sorulan sorular bölümünü göster</p>
            </div>
            <Switch
              checked={faqVisible}
              onChange={(e) => setValue("faqVisible", e.target.checked)}
            />
          </div>

          <div>
            <Label htmlFor="faqTitle">Başlık</Label>
            <Input
              id="faqTitle"
              {...register("faqTitle")}
              placeholder="Sık Sorulan Sorular"
            />
          </div>

          <div>
            <Label htmlFor="faqSubtitle">Alt Başlık</Label>
            <Input
              id="faqSubtitle"
              {...register("faqSubtitle")}
              placeholder="Merak edilenler"
            />
          </div>
        </CardContent>
      </Card>

      {/* CTA Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">CTA Bölümü</h3>
              <p className="text-sm text-gray-500">Aksiyon çağrısı bölümünü göster</p>
            </div>
            <Switch
              checked={ctaVisible}
              onChange={(e) => setValue("ctaVisible", e.target.checked)}
            />
          </div>

          <div>
            <Label htmlFor="ctaTitle">Başlık</Label>
            <Input
              id="ctaTitle"
              {...register("ctaTitle")}
              placeholder="Başlamaya Hazır mısınız?"
            />
          </div>

          <div>
            <Label htmlFor="ctaSubtitle">Alt Başlık</Label>
            <Textarea
              id="ctaSubtitle"
              {...register("ctaSubtitle")}
              placeholder="Uzman ekibimiz hedeflerinize ulaşmanıza yardımcı olmaya hazır."
              className="min-h-[80px]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ctaBtnText">Buton Metni</Label>
              <Input
                id="ctaBtnText"
                {...register("ctaBtnText")}
                placeholder="İletişime Geçin"
              />
            </div>
            <div>
              <Label htmlFor="ctaBtnLink">Buton Linki</Label>
              <Input
                id="ctaBtnLink"
                {...register("ctaBtnLink")}
                placeholder="/iletisim"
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
