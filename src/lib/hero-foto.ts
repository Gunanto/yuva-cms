import sharp from "sharp";

// Konversi foto hero ke WebP di server (0.6.0): orientasi EXIF
// diluruskan, sisi terpanjang maks 1600px, kualitas 82. Hanya hasil
// WebP ini yang disimpan; berkas asli tidak pernah ditulis ke disk.
export async function konversiKeWebp(masukan: Buffer): Promise<Buffer> {
  return sharp(masukan, { animated: true })
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

export function adalahWebp(buf: Buffer): boolean {
  return (
    buf.length > 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  );
}
