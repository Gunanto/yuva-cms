import { describe, expect, test } from "bun:test";
import sharp from "sharp";
import {
  GALERI_HERO_BAWAAN,
  normalisasiGaleriHero,
  pindahUrutan,
  warnaHexValid,
} from "./hero-galeri";
import { adalahWebp, konversiKeWebp } from "./hero-foto";

describe("pengaturan galeri hero", () => {
  test("bawaan persis", () => {
    expect(normalisasiGaleriHero(null)).toEqual(GALERI_HERO_BAWAAN);
    expect(GALERI_HERO_BAWAAN.heroSlideSeconds).toBe(5);
  });
  test("jeda dijepit 2-30, tebal 0-24, radius 0-48", () => {
    const h = normalisasiGaleriHero({
      heroSlideSeconds: 99, heroFrameWidth: -3, heroFrameRadius: 100,
    });
    expect(h.heroSlideSeconds).toBe(30);
    expect(h.heroFrameWidth).toBe(0);
    expect(h.heroFrameRadius).toBe(48);
    expect(normalisasiGaleriHero({ heroSlideSeconds: 1 }).heroSlideSeconds).toBe(2);
  });
  test("warna hex divalidasi dan dinormalisasi", () => {
    expect(warnaHexValid("#D4A017")).toBe("#d4a017");
    expect(warnaHexValid("#fff")).toBe("#ffffff");
    expect(warnaHexValid("merah")).toBeNull();
    expect(warnaHexValid("#12345g")).toBeNull();
    expect(normalisasiGaleriHero({ heroFrameColor: "x" }).heroFrameColor).toBe("#ffffff");
  });
  test("pindah urutan naik/turun, tepi diam", () => {
    expect(pindahUrutan(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(pindahUrutan(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
    expect(pindahUrutan(["a", "b"], "a", -1)).toEqual(["a", "b"]);
    expect(pindahUrutan(["a", "b"], "z", 1)).toEqual(["a", "b"]);
  });
});

describe("konversi WebP", () => {
  test("PNG besar menjadi WebP maks 1600px", async () => {
    const png = await sharp({
      create: { width: 2400, height: 1200, channels: 3, background: "#224488" },
    }).png().toBuffer();
    const webp = await konversiKeWebp(png);
    expect(adalahWebp(webp)).toBe(true);
    const meta = await sharp(webp).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.width).toBe(1600);
    expect(meta.height).toBe(800);
  });
  test("berkas bukan gambar ditolak", async () => {
    await expect(konversiKeWebp(Buffer.from("bukan gambar"))).rejects.toThrow();
  });
});
