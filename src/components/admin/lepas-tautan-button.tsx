"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Unlink } from "lucide-react";
import { Button } from "@/components/ui";
import { langkahKonfirmasi } from "@/lib/lepas-tautan";

/**
 * Tombol Lepas tautan SSO (0.7.2) dengan konfirmasi dua langkah:
 * klik pertama mempersenjatai tombol (label berubah, tombol TETAP
 * bisa diklik — jangan dinonaktifkan, klik kedua harus bisa
 * ditekan), klik kedua benar-benar melepas lewat endpoint
 * admin. Bila 8 detik tidak diklik lagi, tombol kembali seperti
 * semula.
 */
export function LepasTautanButton({
  userId,
  nama,
}: {
  userId: string;
  nama: string;
}) {
  const router = useRouter();
  const [siap, setSiap] = useState(false);
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [galat, setGalat] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  async function klik() {
    if (langkahKonfirmasi(siap) === "persenjatai") {
      setSiap(true);
      setPesan(null);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setSiap(false), 8000);
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    setMengirim(true);
    try {
      const r = await fetch(`/api/users/${userId}/lepas-tautan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        throw new Error(data.error || "Gagal melepas tautan GezyLogin");
      }
      setGalat(false);
      setPesan(data.pesan);
      setSiap(false);
      router.refresh();
    } catch (e) {
      setGalat(true);
      setPesan(e instanceof Error ? e.message : "Gagal melepas tautan GezyLogin");
      setSiap(false);
    } finally {
      setMengirim(false);
    }
  }

  return (
    <span className="flex flex-col items-start sm:items-end gap-1">
      <Button
        type="button"
        variant={siap ? "destructive" : "outline"}
        size="sm"
        onClick={klik}
        disabled={mengirim}
      >
        <Unlink className="mr-1.5 h-4 w-4" />
        {mengirim
          ? "Melepas…"
          : siap
            ? `Yakin lepas tautan ${nama}? Klik lagi`
            : "Lepas tautan"}
      </Button>
      {pesan && (
        <span
          role="status"
          className={`text-xs max-w-xs ${galat ? "text-red-600" : "text-green-700"}`}
        >
          {pesan}
        </span>
      )}
    </span>
  );
}
