import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/sidebar";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/theme-provider";
import { getSekolahPusat, getThemeSettings } from "@/lib/theme";
import { isHanyaLihat } from "@/lib/hanya-lihat";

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
        <AdminSidebar
          namaSekolah={sekolah.namaSekolah}
          footerPanel={sekolah.footerPanel}
        />
        {/* Main content - with responsive padding */}
        <main className="min-h-screen pt-16 px-4 pb-8 lg:pt-0 lg:pl-64 lg:pr-0">
          <div className="lg:p-8">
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
          </div>
        </main>
      </div>
    </SessionProvider>
    </ThemeProvider>
  );
}
