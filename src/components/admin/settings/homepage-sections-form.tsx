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
      alert("Pengaturan gagal disimpan");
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
              <h3 className="font-medium text-gray-900">Bagian Halaman</h3>
              <p className="text-sm text-gray-500">Tampilkan halaman unggulan di beranda</p>
            </div>
            <Switch
              checked={pagesVisible}
              onChange={(e) => setValue("pagesVisible", e.target.checked)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="pagesTitle">Judul</Label>
              <Input
                id="pagesTitle"
                {...register("pagesTitle")}
                placeholder="Layanan Kami"
              />
            </div>
            <div>
              <Label htmlFor="pagesLimit">Jumlah Item yang Ditampilkan</Label>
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
            <Label htmlFor="pagesSubtitle">Subjudul</Label>
            <Input
              id="pagesSubtitle"
              {...register("pagesSubtitle")}
              placeholder="Jelajahi beragam layanan kami"
            />
          </div>

          <div>
            <Label htmlFor="pagesReadMoreText">Teks Baca Selengkapnya</Label>
            <Input
              id="pagesReadMoreText"
              {...register("pagesReadMoreText")}
              placeholder="Informasi Lengkap"
            />
          </div>
        </CardContent>
      </Card>

      {/* Blog Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">Bagian Blog</h3>
              <p className="text-sm text-gray-500">Tampilkan tulisan blog di beranda</p>
            </div>
            <Switch
              checked={blogVisible}
              onChange={(e) => setValue("blogVisible", e.target.checked)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="blogTitle">Judul</Label>
              <Input
                id="blogTitle"
                {...register("blogTitle")}
                placeholder="Blog"
              />
            </div>
            <div>
              <Label htmlFor="blogLimit">Jumlah Tulisan yang Ditampilkan</Label>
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
            <Label htmlFor="blogSubtitle">Subjudul</Label>
            <Input
              id="blogSubtitle"
              {...register("blogSubtitle")}
              placeholder="Berita dan wawasan terbaru"
            />
          </div>

          <div>
            <Label htmlFor="blogViewAllText">Teks Lihat Semua</Label>
            <Input
              id="blogViewAllText"
              {...register("blogViewAllText")}
              placeholder="Lihat Semua Tulisan"
            />
          </div>
        </CardContent>
      </Card>

      {/* FAQ Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">Bagian FAQ</h3>
              <p className="text-sm text-gray-500">Tampilkan bagian pertanyaan yang sering diajukan</p>
            </div>
            <Switch
              checked={faqVisible}
              onChange={(e) => setValue("faqVisible", e.target.checked)}
            />
          </div>

          <div>
            <Label htmlFor="faqTitle">Judul</Label>
            <Input
              id="faqTitle"
              {...register("faqTitle")}
              placeholder="Pertanyaan yang Sering Diajukan"
            />
          </div>

          <div>
            <Label htmlFor="faqSubtitle">Subjudul</Label>
            <Input
              id="faqSubtitle"
              {...register("faqSubtitle")}
              placeholder="Hal-hal yang sering ditanyakan"
            />
          </div>
        </CardContent>
      </Card>

      {/* CTA Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h3 className="font-medium text-gray-900">Bagian CTA</h3>
              <p className="text-sm text-gray-500">Tampilkan bagian ajakan bertindak (CTA)</p>
            </div>
            <Switch
              checked={ctaVisible}
              onChange={(e) => setValue("ctaVisible", e.target.checked)}
            />
          </div>

          <div>
            <Label htmlFor="ctaTitle">Judul</Label>
            <Input
              id="ctaTitle"
              {...register("ctaTitle")}
              placeholder="Siap untuk Memulai?"
            />
          </div>

          <div>
            <Label htmlFor="ctaSubtitle">Subjudul</Label>
            <Textarea
              id="ctaSubtitle"
              {...register("ctaSubtitle")}
              placeholder="Tim ahli kami siap membantu Anda mencapai tujuan."
              className="min-h-[80px]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ctaBtnText">Teks Tombol</Label>
              <Input
                id="ctaBtnText"
                {...register("ctaBtnText")}
                placeholder="Hubungi Kami"
              />
            </div>
            <div>
              <Label htmlFor="ctaBtnLink">Tautan Tombol</Label>
              <Input
                id="ctaBtnLink"
                {...register("ctaBtnLink")}
                placeholder="/kontak"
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
