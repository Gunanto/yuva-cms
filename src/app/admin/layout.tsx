import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/sidebar";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/theme-provider";
import { getSekolahPusat, getThemeSettings } from "@/lib/theme";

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
          <div className="lg:p-8">{children}</div>
        </main>
      </div>
    </SessionProvider>
    </ThemeProvider>
  );
}
