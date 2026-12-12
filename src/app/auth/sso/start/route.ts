import { signIn } from "@/lib/auth";

/**
 * Rute mulai SSO seragam keluarga Gezy: GET /auth/sso/start
 * mengalihkan ke provider GezyLogin lewat signIn Auth.js (state +
 * PKCE dibuat Auth.js dan disimpan sebagai cookie). Tujuan sesudah
 * login bawaan /admin/dashboard; ?next=<path lokal> boleh menimpanya.
 */
export async function GET(request: Request) {
  const next = new URL(request.url).searchParams.get("next");
  const redirectTo =
    next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/admin/dashboard";
  await signIn("gezylogin", { redirectTo });
}
