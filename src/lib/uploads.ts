import path from "path";

/**
 * Direktori penyimpanan gambar hasil unggahan panel admin.
 * Bawaan: folder "uploads" di root aplikasi (di VPS: /var/www/yuva-cms/uploads).
 * Bisa diganti lewat variabel lingkungan UPLOAD_DIR, misalnya ke disk terpisah.
 */
export const UPLOAD_DIR =
  process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** Jenis berkas yang diterima, dipetakan ke ekstensi penyimpanannya. */
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

export const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  svg: "image/svg+xml",
  ico: "image/x-icon",
};

/** Nama berkas unggahan selalu berbentuk UUID + ekstensi yang dikenal. */
export const UPLOAD_FILENAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif|avif|svg|ico)$/;
