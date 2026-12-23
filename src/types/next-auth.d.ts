import { DefaultSession, DefaultUser } from "next-auth";
import { JWT, DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      /** Salinan foto pusat lokal (0.7.8); null = tampil inisial. */
      foto_url: string | null;
      inisial: string;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    role: string;
    /** Versi sesi akun lokal saat login (0.7.2, pencabutan sesi). */
    sessionVersion?: number;
    foto_url?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    role?: string;
    /** Cap versi sesi; token lama tanpa cap dianggap 0. */
    sv?: number;
    foto_url?: string | null;
  }
}
