/**
 * Tema gelap/terang Gezy-Web (0.5.0).
 *
 * Pilihan pengguna disimpan di localStorage; belum memilih ->
 * mengikuti prefers-color-scheme sistem. Kelas `.dark` di <html>
 * adalah sumber kebenaran tampilan; skrip anti-flash di layout akar
 * memasangnya sebelum render pertama.
 */

export const TEMA_STORAGE_KEY = "gezyweb-tema";

export type Tema = "gelap" | "terang";

/** Nilai tersimpan yang sah, atau null bila belum memilih/rusak. */
export function temaTersimpan(nilai: string | null): Tema | null {
  return nilai === "gelap" || nilai === "terang" ? nilai : null;
}

/** Tema awal: pilihan tersimpan menang, sisanya ikut sistem. */
export function temaAwal(tersimpan: string | null, sistemGelap: boolean): Tema {
  return temaTersimpan(tersimpan) ?? (sistemGelap ? "gelap" : "terang");
}

export function temaBerikutnya(sekarang: Tema): Tema {
  return sekarang === "gelap" ? "terang" : "gelap";
}

/**
 * Skrip inline anti-flash: jalan sebelum halaman digambar, jadi
 * tidak ada kedip terang pada pengguna tema gelap. Isinya harus
 * persis logika temaAwal di atas (diuji di tema.test.ts).
 */
export const SKRIP_ANTI_FLASH = `(function(){try{var t=localStorage.getItem("${TEMA_STORAGE_KEY}");var gelap=t==="gelap"||(t!=="terang"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(gelap)document.documentElement.classList.add("dark");}catch(e){}})();`;
