import { db } from "@/lib/db";

/**
 * Teks berjalan (running text) tetap di bagian bawah semua halaman publik.
 * Isinya diatur dari panel admin: Pengaturan → Umum → Teks Berjalan.
 */
export async function RunningText() {
  const settings = await db.siteSettings.findFirst();
  const text = settings?.runningText?.trim();

  if (!settings?.runningTextVisible || !text) {
    return null;
  }

  // Ulangi teks agar jalur berjalan selalu penuh, lalu gandakan untuk
  // putaran mulus (animasi menggeser -50%).
  const segment = Array.from({ length: 3 }, () => text).join("  •  ") + "  •  ";

  return (
    <>
      {/* Ruang agar footer tidak tertutup bilah teks berjalan */}
      <div aria-hidden="true" className="h-10" />
      <div
        role="marquee"
        aria-label={text}
        className="running-text fixed inset-x-0 bottom-0 z-50 flex h-10 items-center overflow-hidden bg-brand-accent text-white shadow-[0_-2px_10px_rgba(0,0,0,0.15)]"
      >
        <div className="running-text-track flex shrink-0 whitespace-nowrap text-sm font-medium">
          <span className="pr-2">{segment}</span>
          <span className="pr-2" aria-hidden="true">
            {segment}
          </span>
        </div>
      </div>
    </>
  );
}
