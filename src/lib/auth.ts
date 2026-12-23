import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./db";
import {
  gezyLoginCallbacks,
  gezyLoginProvider,
  useSecureCookies as cookieAmanDariOrigin,
  type GezyLoginUserStore,
  type LocalRole,
} from "./gezylogin";
import { inisialNama, urlFotoHeader } from "./foto-pusat";

/** Kolom akun lokal untuk store SSO — tanpa blob foto (0.7.8). */
const PILIH_AKUN = {
  id: true,
  email: true,
  name: true,
  role: true,
  gezyloginSub: true,
  sessionVersion: true,
  deletedAt: true,
  fotoPusatAda: true,
  fotoPusatUpdatedAt: true,
} as const;

type BarisAkun = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  gezyloginSub: string | null;
  sessionVersion: number;
  deletedAt: Date | null;
  fotoPusatAda: boolean;
  fotoPusatUpdatedAt: string | null;
};

function keRecord(user: BarisAkun): BarisAkun & { role: LocalRole; punyaFotoPusat: boolean };
function keRecord(user: null): null;
function keRecord(user: BarisAkun | null) {
  return (
    user && {
      ...user,
      role: user.role as LocalRole,
      punyaFotoPusat: Boolean(user.fotoPusatAda),
    }
  );
}

/** Store akun lokal berbasis Prisma untuk JIT/penautan GezyLogin. */
const gezyLoginStore: GezyLoginUserStore = {
  async findBySub(sub) {
    const user = await db.user.findUnique({
      where: { gezyloginSub: sub },
      select: PILIH_AKUN,
    });
    return keRecord(user);
  },
  async findByEmail(email) {
    const user = await db.user.findUnique({
      where: { email },
      select: PILIH_AKUN,
    });
    return keRecord(user);
  },
  async findById(id) {
    const user = await db.user.findUnique({
      where: { id },
      select: PILIH_AKUN,
    });
    return keRecord(user);
  },
  async create(data) {
    const user = await db.user.create({
      data: {
        email: data.email,
        password: data.passwordHash,
        name: data.name,
        role: data.role,
        gezyloginSub: data.gezyloginSub,
      },
      select: PILIH_AKUN,
    });
    return keRecord(user);
  },
  async update(id, data) {
    const user = await db.user.update({
      where: { id },
      data,
      select: PILIH_AKUN,
    });
    return keRecord(user);
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Di belakang nginx request terbaca http://localhost:3002; host
  // publik dipercaya dari AUTH_URL/header forwarded, dan cookie
  // aman ditetapkan dari origin publik (https) agar nama cookie
  // state/PKCE/sesi konsisten antara signin dan callback.
  trustHost: true,
  useSecureCookies: cookieAmanDariOrigin(),
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await db.user.findFirst({
          where: {
            email: credentials.email as string,
            deletedAt: null,
          },
        });

        if (!user) {
          return null;
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!passwordMatch) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          sessionVersion: user.sessionVersion,
          // Salinan foto pusat hasil login SSO sebelumnya (0.7.8).
          foto_url: urlFotoHeader({
            punyaSalinan: Boolean(
              (user as { fotoPusatAda?: boolean }).fotoPusatAda
            ),
            salinanUpdatedAt:
              (user as { fotoPusatUpdatedAt?: string | null })
                .fotoPusatUpdatedAt ?? null,
          }).foto_url,
        };
      },
    }),
    // SSO GezyLogin (guru/admin/superadmin saja). Login email lama di
    // atas tetap jalan berdampingan.
    gezyLoginProvider(),
  ],
  callbacks: {
    ...gezyLoginCallbacks(gezyLoginStore),
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.role = token.role as string;
        // Foto pusat (0.7.8): URL salinan lokal + inisial cadangan.
        session.user.foto_url = token.foto_url ?? null;
        session.user.inisial = inisialNama(session.user.name ?? session.user.email);
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    // Galat SSO (mis. AccessDenied untuk murid) tampil sebagai pesan
    // jelas di halaman login, bukan halaman galat bawaan Auth.js.
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
});
