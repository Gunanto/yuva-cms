import { NextRequest } from "next/server";
import { handlers } from "@/lib/auth";
import { buildCallbackForwardRequest } from "@/lib/gezylogin";

/**
 * Callback terdaftar di GezyLogin: GET /auth/callback?code=…&state=…
 *
 * Handler Auth.js sendiri tinggal di /api/auth/callback/gezylogin,
 * jadi request diteruskan ke sana apa adanya (query code/state dan
 * cookie PKCE/state ikut) dan respons handler — redirect ke tujuan
 * login beserta Set-Cookie sesi, atau redirect ke /login?error=… —
 * dikembalikan ke browser tanpa diubah.
 */
export async function GET(request: Request) {
  // NextRequest (bukan Request polos) wajib: handler next-auth
  // membaca req.nextUrl saat AUTH_URL diatur.
  return handlers.GET(new NextRequest(buildCallbackForwardRequest(request)));
}
