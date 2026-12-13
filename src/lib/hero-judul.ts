/**
 * Judul hero beranda (0.7.0): sumber nama sekolah yang tampil.
 *
 * Urutan yang jelas, tidak saling menimpa diam-diam:
 * 1. Judul terisi di Panel Admin > Pengaturan > Beranda > Hero
 *    (SiteSettings.heroTitle) — pilihan admin lokal, menang.
 *    Kata disorot (heroHighlightedWord) terisi dipakai apa adanya;
 *    kosong -> nama sekolah pusat bila ada di dalam judul.
 * 2. Judul kosong -> mengikuti nama sekolah pusat GezyLogin
 *    (Pengaturan > Sekolah di pusat, cache lokal 0.4.0):
 *    "Selamat Datang di <nama pusat>", nama pusat yang disorot.
 *    Kata disorot terisi sendiri (judul kosong) dipakai sebagai
 *    nama pada pola yang sama.
 *
 * Mengubah nama di pusat TIDAK mengubah judul lokal yang sudah
 * terisi; kosongkan judul + kata disorot di panel untuk mengikuti
 * pusat lagi. Navbar/footer publik selalu nama pusat.
 */
export interface JudulHero {
  judul: string;
  disorot: string;
  sumber: "lokal" | "pusat";
}

function bersih(v: string | null | undefined): string {
  return typeof v === "string" ? v.trim() : "";
}

export function judulHero(
  heroTitle: string | null | undefined,
  heroHighlightedWord: string | null | undefined,
  namaSekolahPusat: string,
): JudulHero {
  const judul = bersih(heroTitle);
  const disorot = bersih(heroHighlightedWord);
  const namaPusat = bersih(namaSekolahPusat);

  if (judul) {
    return {
      judul,
      disorot: disorot || (namaPusat && judul.includes(namaPusat) ? namaPusat : ""),
      sumber: "lokal",
    };
  }
  const nama = disorot || namaPusat;
  return {
    judul: nama ? `Selamat Datang di ${nama}` : "Selamat Datang di Situs Kami",
    disorot: nama,
    sumber: "pusat",
  };
}
