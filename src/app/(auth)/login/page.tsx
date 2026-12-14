"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, PasswordInput, Card, CardHeader, CardTitle, CardContent } from "@/components/ui";
import { ThemeToggle } from "@/components/theme-toggle";

/** Pesan untuk galat yang dikembalikan Auth.js lewat ?error=… */
function ssoErrorMessage(error: string | null): string {
  switch (error) {
    case "AccessDenied":
      return "Peran akun GezyLogin Anda tidak diizinkan memakai panel admin ini (khusus guru, admin, dan superadmin), atau akun lokal Anda sudah dinonaktifkan. Hubungi admin bila Anda merasa seharusnya punya akses.";
    case "OAuthCallbackError":
    case "OAuthSignin":
    case "Callback":
      return "Login GezyLogin gagal diselesaikan (kode login mungkin kedaluwarsa atau sudah dipakai). Silakan coba masuk lagi.";
    case "Configuration":
      return "Login GezyLogin belum terkonfigurasi dengan benar di server. Hubungi admin.";
    default:
      return error ? "Login gagal. Silakan coba lagi." : "";
  }
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState(() =>
    ssoErrorMessage(searchParams.get("error"))
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });

    if (result?.error) {
      setError("Email atau kata sandi tidak valid");
      setLoading(false);
    } else {
      router.push("/admin/dashboard");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <ThemeToggle className="absolute right-4 top-4" />
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Masuk Admin</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="admin@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
                Kata Sandi
              </label>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sedang masuk..." : "Masuk"}
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">atau</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          {/* SSO GezyLogin untuk guru/admin/superadmin; mulai dari rute
              seragam /auth/sso/start. */}
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => window.location.assign("/auth/sso/start")}
          >
            Masuk dengan GezyLogin
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
