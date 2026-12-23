import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/sidebar";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/theme-provider";
import { getSekolahPusat, getThemeSettings } from "@/lib/theme";
import { isHanyaLihat } from "@/lib/hanya-lihat";
import { version as appVersion } from "../../../package.json";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const [settings, sekolah] = await Promise.all([
    getThemeSettings(),
    getSekolahPusat(),
  ]);

  return (
    <ThemeProvider settings={settings}>
    <SessionProvider session={session}>
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar namaSekolah={sekolah.namaSekolah} />
        {/* Konten terpusat kanan-kiri di ruang sesudah sidebar
            (maks 1240px), di bawah header fixed; ruang bawah untuk
            footer fixed laptop/iPad dan bar ikon bawah HP. */}
        <main className="min-h-screen pb-24 pt-16 min-[769px]:pb-20 min-[769px]:pl-[212px] print:pb-0 print:pl-0 print:pt-0">
          <div className="mx-auto w-full max-w-[1240px] px-4 py-6 min-[769px]:p-8">
            {isHanyaLihat(session.user.role) ? (
              <>
                {/* Mode hanya lihat (0.7.6): pengawas/kepsek murni.
                    Banner + fieldset disabled menonaktifkan semua
                    isian/tombol simpan di formulir; penolakan
                    sesungguhnya tetap di server (guard API). */}
                <p
                  role="status"
                  className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                >
                  <strong>Hanya lihat.</strong> Anda dapat melihat panel
                  admin, tetapi tidak dapat mengubah data.
                </p>
                <fieldset disabled className="contents">
                  {children}
                </fieldset>
              </>
            ) : (
              children
            )}

            {/* Footer dua baris pola keluarga Gezy (0.7.9): fixed di
                tengah laptop/iPad seperti header/sidebar, mengalir
                di akhir isi HP. Teks pusat dari GezyLogin, Versi
                tetap versi aplikasi ini. */}
            <footer className="mt-10 border-t border-gray-200 pt-4 text-center print:hidden min-[769px]:fixed min-[769px]:bottom-0 min-[769px]:left-[212px] min-[769px]:right-0 min-[769px]:z-30 min-[769px]:mt-0 min-[769px]:flex min-[769px]:h-14 min-[769px]:flex-col min-[769px]:items-center min-[769px]:justify-center min-[769px]:bg-white min-[769px]:pt-0">
              <p className="text-xs text-gray-400">{sekolah.footerPanel}</p>
              <p className="text-xs text-gray-400">Versi {appVersion}</p>
            </footer>
          </div>
        </main>
      </div>
    </SessionProvider>
    </ThemeProvider>
  );
}
