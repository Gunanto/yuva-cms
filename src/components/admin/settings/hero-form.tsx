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
import { ImageUploadField } from "@/components/admin/image-upload-field";

interface HeroFormProps {
  initialData: HeroSettingsFormData;
  /** Nama sekolah pusat GezyLogin saat ini (cadangan judul kosong). */
  namaSekolahPusat?: string;
}

export function HeroForm({ initialData, namaSekolahPusat }: HeroFormProps) {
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
      alert("Pengaturan gagal disimpan");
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
                Visibilitas Bagian Hero
              </h3>
              <p className="text-sm text-gray-500">
                Tampilkan atau sembunyikan bagian ini di beranda
              </p>
            </div>
            <Switch
              checked={heroVisible}
              onChange={(e) => setValue("heroVisible", e.target.checked)}
            />
          </div>

          <div>
            <Label htmlFor="heroTitle">Judul</Label>
            <Input
              id="heroTitle"
              {...register("heroTitle")}
              placeholder={
                namaSekolahPusat
                  ? `Selamat Datang di ${namaSekolahPusat}`
                  : "Selamat Datang di Situs Kami"
              }
            />
            <p className="mt-1 text-xs text-gray-500">
              Nama sekolah pada judul hero. Terisi di sini = pilihan
              lokal yang menang dan tidak berubah saat nama di pusat
              GezyLogin diganti. Kosongkan judul dan kata yang disorot
              untuk mengikuti nama sekolah pusat
              {namaSekolahPusat ? ` (sekarang: ${namaSekolahPusat})` : ""},
              sama seperti navbar dan footer.
            </p>
            {namaSekolahPusat ? (
              <button
                type="button"
                className="mt-2 min-h-11 text-sm font-medium text-brand-accent hover:underline"
                onClick={() => {
                  setValue("heroTitle", "");
                  setValue("heroHighlightedWord", "");
                }}
              >
                Kosongkan, ikuti nama sekolah pusat ({namaSekolahPusat})
              </button>
            ) : null}
          </div>

          <div>
            <Label htmlFor="heroHighlightedWord">Kata yang Disorot</Label>
            <Input
              id="heroHighlightedWord"
              {...register("heroHighlightedWord")}
              placeholder={namaSekolahPusat || "Selamat Datang"}
            />
            <p className="mt-1 text-xs text-gray-500">
              Bagian judul yang tampil dengan gradien warna aksen,
              biasanya nama sekolah. Kosong = nama sekolah pusat bila
              ada di dalam judul.
            </p>
          </div>

          <div>
            <Label htmlFor="heroSubtitle">Subjudul</Label>
            <Textarea
              id="heroSubtitle"
              {...register("heroSubtitle")}
              placeholder="Layanan profesional yang disesuaikan dengan kebutuhan Anda."
              className="min-h-[100px]"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-medium text-gray-900 pb-2 border-b">
            Tombol Utama
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="heroPrimaryBtnText">Teks Tombol</Label>
              <Input
                id="heroPrimaryBtnText"
                {...register("heroPrimaryBtnText")}
                placeholder="Mulai"
              />
            </div>
            <div>
              <Label htmlFor="heroPrimaryBtnLink">Tautan Tombol</Label>
              <Input
                id="heroPrimaryBtnLink"
                {...register("heroPrimaryBtnLink")}
                placeholder="/kontak"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-medium text-gray-900 pb-2 border-b">
            Tombol Sekunder
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="heroSecondaryBtnText">Teks Tombol</Label>
              <Input
                id="heroSecondaryBtnText"
                {...register("heroSecondaryBtnText")}
                placeholder="Tentang"
              />
            </div>
            <div>
              <Label htmlFor="heroSecondaryBtnLink">Tautan Tombol</Label>
              <Input
                id="heroSecondaryBtnLink"
                {...register("heroSecondaryBtnLink")}
                placeholder="/tentang"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b">
            <ImageIcon className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Gambar Hero</h3>
          </div>

          <ImageUploadField
            id="heroImage"
            label="Gambar Hero"
            value={watch("heroImage")}
            onChange={(value) => setValue("heroImage", value, { shouldDirty: true })}
            helpText="Gambar utama yang ditampilkan di bagian hero"
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-medium text-gray-900 pb-2 border-b">
            Statistik
          </h3>
          <p className="text-sm text-gray-500 -mt-2">
            Kartu statistik yang ditampilkan di bagian hero
          </p>

          {/* Info box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
            <p className="text-sm text-blue-700">
              <strong>Tips:</strong> Untuk menyembunyikan statistik, atur nilainya menjadi{" "}
              <strong>0</strong>. Jika nilainya 0, kartu terkait
              tidak akan ditampilkan di beranda.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="heroStatsYears">Tahun Pengalaman</Label>
              <Input
                id="heroStatsYears"
                type="number"
                min="0"
                {...register("heroStatsYears", { valueAsNumber: true })}
                placeholder="15"
              />
              <p className="mt-1 text-xs text-gray-500">
                Contoh: 15 → &quot;15+ Tahun Pengalaman&quot; | 0 = Sembunyikan
              </p>
            </div>
            <div>
              <Label htmlFor="heroStatsPatients">Jumlah Pelanggan</Label>
              <Input
                id="heroStatsPatients"
                type="number"
                min="0"
                {...register("heroStatsPatients", { valueAsNumber: true })}
                placeholder="5000"
              />
              <p className="mt-1 text-xs text-gray-500">
                Contoh: 5000 → &quot;5000+ Pelanggan Puas&quot; | 0 = Sembunyikan
              </p>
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
