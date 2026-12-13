"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Images, Save, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  pindahUrutan,
  type PengaturanGaleriHero,
} from "@/lib/hero-galeri";

export interface FotoHero {
  id: string;
  url: string;
  order: number;
  active: boolean;
}

// Galeri foto hero (0.6.0): unggah banyak sekaligus (server mengubah
// ke WebP), urutan naik/turun, aktif/nonaktif, hapus, jeda slideshow,
// dan palet garis tepi (warna + tebal + radius) dengan pratinjau.
export function HeroGaleriForm({
  initialPhotos,
  initialSettings,
}: {
  initialPhotos: FotoHero[];
  initialSettings: PengaturanGaleriHero;
}) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [settings, setSettings] = useState(initialSettings);
  const [pesan, setPesan] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const berkasRef = useRef<HTMLInputElement>(null);

  async function muatUlang() {
    const res = await fetch("/api/hero-photos");
    if (res.ok) {
      const data = await res.json();
      setPhotos(data.photos);
      setSettings(data.settings);
    }
  }

  async function unggah(files: FileList | null) {
    if (!files || files.length === 0) return;
    setSibuk(true);
    setPesan(null);
    const form = new FormData();
    for (const f of Array.from(files)) form.append("files", f);
    const res = await fetch("/api/hero-photos", { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    setSibuk(false);
    if (!res.ok) {
      setPesan(data.error || "Unggahan gagal");
      return;
    }
    const gagal = (data.gagal ?? [])
      .map((g: { nama: string; alasan: string }) => `${g.nama}: ${g.alasan}`)
      .join("; ");
    setPesan(
      `${data.berhasil.length} foto terunggah sebagai WebP.` +
        (gagal ? ` Gagal: ${gagal}` : ""),
    );
    await muatUlang();
  }

  async function pindah(id: string, arah: -1 | 1) {
    const ids = pindahUrutan(photos.map((p) => p.id), id, arah);
    setPhotos(ids.map((x) => photos.find((p) => p.id === x)!));
    await fetch("/api/hero-photos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
  }

  async function ubahAktif(foto: FotoHero) {
    setPhotos(photos.map((p) => (p.id === foto.id ? { ...p, active: !p.active } : p)));
    await fetch(`/api/hero-photos/${foto.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !foto.active }),
    });
  }

  async function hapus(foto: FotoHero) {
    if (!window.confirm("Hapus foto hero ini? Berkas WebP-nya ikut terhapus.")) return;
    setPhotos(photos.filter((p) => p.id !== foto.id));
    await fetch(`/api/hero-photos/${foto.id}`, { method: "DELETE" });
  }

  async function simpanPengaturan() {
    setSibuk(true);
    const res = await fetch("/api/hero-photos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    const data = await res.json().catch(() => ({}));
    setSibuk(false);
    if (res.ok) {
      setSettings(data.settings);
      setPesan("Pengaturan galeri hero tersimpan!");
    } else {
      setPesan(data.error || "Gagal menyimpan pengaturan");
    }
  }

  const pratinjau = photos.find((p) => p.active) ?? photos[0];

  return (
    <Card>
      <CardContent className="pt-6 space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Images className="w-5 h-5 text-gray-500" />
          <h3 className="font-medium text-gray-900">Galeri Foto Hero</h3>
        </div>
        <p className="text-sm text-gray-500">
          Unggah banyak foto sekaligus; server mengubahnya menjadi WebP.
          Foto aktif berganti otomatis di beranda. Bila daftar kosong,
          gambar hero tunggal di atas yang tampil.
        </p>

        <div>
          <input
            ref={berkasRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            multiple
            className="hidden"
            onChange={(e) => {
              unggah(e.target.files);
              e.target.value = "";
            }}
          />
          <Button type="button" disabled={sibuk} onClick={() => berkasRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            {sibuk ? "Mengunggah..." : "Unggah Foto (bisa banyak)"}
          </Button>
          {pesan && <p className="mt-2 text-sm text-gray-600">{pesan}</p>}
        </div>

        {photos.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {photos.map((foto, i) => (
              <li key={foto.id} className="flex items-center gap-3 rounded-lg border p-2">
                <Image
                  src={foto.url}
                  alt=""
                  width={64}
                  height={80}
                  className={`h-20 w-16 rounded object-cover ${foto.active ? "" : "opacity-40"}`}
                />
                <div className="flex-1 text-sm">
                  <div className="font-medium text-gray-900">Foto {i + 1}</div>
                  <label className="mt-1 flex items-center gap-2 text-gray-600">
                    <input
                      type="checkbox"
                      checked={foto.active}
                      onChange={() => ubahAktif(foto)}
                    />
                    Tampil
                  </label>
                </div>
                <div className="flex flex-col gap-1">
                  <Button type="button" variant="outline" size="sm" aria-label="Naikkan urutan"
                    disabled={i === 0} onClick={() => pindah(foto.id, -1)}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="outline" size="sm" aria-label="Turunkan urutan"
                    disabled={i === photos.length - 1} onClick={() => pindah(foto.id, 1)}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="outline" size="sm" aria-label="Hapus foto"
                    onClick={() => hapus(foto)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="heroSlideSeconds">Jeda pergantian (detik, 2–30)</Label>
            <Input id="heroSlideSeconds" type="number" min={2} max={30}
              value={settings.heroSlideSeconds}
              onChange={(e) => setSettings({ ...settings, heroSlideSeconds: Number(e.target.value) })} />
          </div>
          <div>
            <Label htmlFor="heroFrameWidth">Tebal garis tepi (px, 0–24)</Label>
            <Input id="heroFrameWidth" type="number" min={0} max={24}
              value={settings.heroFrameWidth}
              onChange={(e) => setSettings({ ...settings, heroFrameWidth: Number(e.target.value) })} />
          </div>
          <div>
            <Label htmlFor="heroFrameColor">Warna garis tepi</Label>
            <div className="flex items-center gap-2">
              <input id="heroFrameColor" type="color" className="h-10 w-14 cursor-pointer"
                value={settings.heroFrameColor}
                onChange={(e) => setSettings({ ...settings, heroFrameColor: e.target.value })} />
              <Input aria-label="Kode warna garis tepi" value={settings.heroFrameColor}
                onChange={(e) => setSettings({ ...settings, heroFrameColor: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="heroFrameRadius">Radius sudut (px, 0–48)</Label>
            <Input id="heroFrameRadius" type="number" min={0} max={48}
              value={settings.heroFrameRadius}
              onChange={(e) => setSettings({ ...settings, heroFrameRadius: Number(e.target.value) })} />
          </div>
        </div>

        {pratinjau && (
          <div>
            <p className="mb-2 text-sm text-gray-500">Pratinjau garis tepi:</p>
            <div
              className="relative aspect-[3/4] w-40 overflow-hidden"
              style={{
                border: `${settings.heroFrameWidth}px solid ${settings.heroFrameColor}`,
                borderRadius: settings.heroFrameRadius,
              }}
            >
              <Image src={pratinjau.url} alt="" fill className="object-cover" />
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button type="button" disabled={sibuk} onClick={simpanPengaturan}>
            <Save className="mr-2 h-4 w-4" /> Simpan Galeri
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
