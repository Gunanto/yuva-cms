// Galeri foto hero beranda (0.6.0): validasi pengaturan slideshow +
// palet garis tepi foto. Murni, tanpa DB/berkas, supaya teruji unit.

export interface PengaturanGaleriHero {
  heroSlideSeconds: number;
  heroFrameColor: string;
  heroFrameWidth: number;
  heroFrameRadius: number;
}

export const GALERI_HERO_BAWAAN: PengaturanGaleriHero = {
  heroSlideSeconds: 5,
  heroFrameColor: "#ffffff",
  heroFrameWidth: 4,
  heroFrameRadius: 24,
};

function jepit(nilai: unknown, min: number, max: number, bawaan: number) {
  const n = typeof nilai === "number" ? nilai : Number(nilai);
  if (!Number.isFinite(n)) return bawaan;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function warnaHexValid(nilai: unknown): string | null {
  if (typeof nilai !== "string") return null;
  const cocok = nilai.trim().match(/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/);
  if (!cocok) return null;
  let hex = cocok[1].toLowerCase();
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  return `#${hex}`;
}

/** Normalisasi pengaturan dari form/API; nilai rusak kembali bawaan. */
export function normalisasiGaleriHero(
  masukan: Partial<Record<keyof PengaturanGaleriHero, unknown>> | null | undefined,
): PengaturanGaleriHero {
  return {
    heroSlideSeconds: jepit(masukan?.heroSlideSeconds, 2, 30, GALERI_HERO_BAWAAN.heroSlideSeconds),
    heroFrameColor: warnaHexValid(masukan?.heroFrameColor) ?? GALERI_HERO_BAWAAN.heroFrameColor,
    heroFrameWidth: jepit(masukan?.heroFrameWidth, 0, 24, GALERI_HERO_BAWAAN.heroFrameWidth),
    heroFrameRadius: jepit(masukan?.heroFrameRadius, 0, 48, GALERI_HERO_BAWAAN.heroFrameRadius),
  };
}

/** Pindah satu id naik/turun satu langkah; urutan lain tetap. */
export function pindahUrutan(ids: string[], id: string, arah: -1 | 1): string[] {
  const hasil = [...ids];
  const i = hasil.indexOf(id);
  const j = i + arah;
  if (i < 0 || j < 0 || j >= hasil.length) return hasil;
  [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  return hasil;
}

export const MAKS_FOTO_HERO_SEKALI = 20;
export const MAKS_UKURAN_FOTO_HERO = 10 * 1024 * 1024; // 10 MB per foto
export const TIPE_FOTO_HERO = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];
