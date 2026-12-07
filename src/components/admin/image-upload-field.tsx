"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value?: string;
  onChange: (value: string) => void;
  helpText?: string;
  accept?: string;
}

/**
 * Kolom gambar dengan unggahan berkas (utama) dan tempel URL (cadangan).
 * Berkas diunggah ke /api/upload dan disimpan di server; nilai kolomnya
 * adalah alamat hasil unggahan, misalnya /uploads/<uuid>.webp.
 */
export function ImageUploadField({
  id,
  label,
  value,
  onChange,
  helpText,
  accept = "image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,image/x-icon",
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function uploadFile(file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Berkas harus berupa gambar.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar melebihi 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.url) {
        throw new Error(result?.error || "Unggahan gagal, coba lagi.");
      }
      onChange(result.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unggahan gagal, coba lagi.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>

      <div
        className={`mt-1 rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
          dragging ? "border-blue-400 bg-blue-50" : "border-gray-200"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) uploadFile(file);
        }}
      >
        {value ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={`Pratinjau ${label.toLowerCase()}`}
              className="mx-auto max-h-40 rounded-md object-contain"
            />
            <div className="flex items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="mr-2 h-4 w-4" />
                )}
                Ganti Gambar
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => onChange("")}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Hapus
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <ImagePlus className="mx-auto h-8 w-8 text-gray-300" />
            <p className="text-sm text-gray-500">
              Seret gambar ke sini, atau
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {uploading ? "Mengunggah..." : "Pilih Gambar"}
            </Button>
            <p className="text-xs text-gray-400">
              JPG, PNG, WebP, GIF, AVIF, SVG, atau ICO, maks. 5 MB
            </p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        id={id}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadFile(file);
          e.target.value = "";
        }}
      />

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}

      <details className="mt-2">
        <summary className="cursor-pointer text-xs text-gray-500">
          atau tempel alamat gambar (URL)
        </summary>
        <Input
          className="mt-1"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://contoh.com/gambar.jpg"
        />
      </details>
    </div>
  );
}
