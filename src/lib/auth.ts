import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./db";
import {
  gezyLoginCallbacks,
  gezyLoginProvider,
  useSecureCookies,
  type GezyLoginUserStore,
  type LocalRole,
} from "./gezylogin";

/** Store akun lokal berbasis Prisma untuk JIT/penautan GezyLogin. */
const gezyLoginStore: GezyLoginUserStore = {
  async findBySub(sub) {
    const user = await db.user.findUnique({ where: { gezyloginSub: sub } });
    return user && { ...user, role: user.role as LocalRole };
  },
  async findByEmail(email) {
    const user = await db.user.findUnique({ where: { email } });
    return user && { ...user, role: user.role as LocalRole };
  },
  async findById(id) {
    const user = await db.user.findUnique({ where: { id } });
    return user && { ...user, role: user.role as LocalRole };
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
    });
    return { ...user, role: user.role as LocalRole };
  },
  async update(id, data) {
    const user = await db.user.update({ where: { id }, data });
    return { ...user, role: user.role as LocalRole };
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Di belakang nginx request terbaca http://localhost:3002; host
  // publik dipercaya dari AUTH_URL/header forwarded, dan cookie
  // aman ditetapkan dari origin publik (https) agar nama cookie
  // state/PKCE/sesi konsisten antara signin dan callback.
  trustHost: true,
  useSecureCookies: useSecureCookies(),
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
