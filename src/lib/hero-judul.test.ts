import { describe, expect, test } from "bun:test";
import { judulHero } from "./hero-judul";

describe("judul hero: lokal menang, kosong mengikuti pusat", () => {
  test("judul lokal terisi tidak ditimpa nama pusat", () => {
    expect(
      judulHero(
        "Selamat Datang di SMP Negeri 1 Punggur",
        "SMP Negeri 1 Punggur",
        "SMPN 1 Punggur",
      ),
    ).toEqual({
      judul: "Selamat Datang di SMP Negeri 1 Punggur",
      disorot: "SMP Negeri 1 Punggur",
      sumber: "lokal",
    });
  });

  test("judul kosong mengikuti nama sekolah pusat", () => {
    expect(judulHero("", "", "SMP Negeri 2 Contoh")).toEqual({
      judul: "Selamat Datang di SMP Negeri 2 Contoh",
      disorot: "SMP Negeri 2 Contoh",
      sumber: "pusat",
    });
    expect(judulHero(null, "  ", "SMPN 1 Punggur").sumber).toBe("pusat");
  });

  test("kata disorot kosong: nama pusat di dalam judul yang disorot", () => {
    expect(judulHero("Selamat Datang di SMPN 1 Punggur", "", "SMPN 1 Punggur")).toEqual({
      judul: "Selamat Datang di SMPN 1 Punggur",
      disorot: "SMPN 1 Punggur",
      sumber: "lokal",
    });
    expect(judulHero("Halo semua", "", "SMPN 1 Punggur").disorot).toBe("");
  });

  test("judul kosong kata disorot terisi: pola sambutan memakai kata itu", () => {
    expect(judulHero("", "SMP Negeri 1 Punggur", "SMPN 1 Punggur")).toEqual({
      judul: "Selamat Datang di SMP Negeri 1 Punggur",
      disorot: "SMP Negeri 1 Punggur",
      sumber: "pusat",
    });
  });
});
