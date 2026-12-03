import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { hit } from "@/lib/limit";

const DUMMY = bcrypt.hashSync("not-a-real-password", 12); // keeps timing equal for unknown emails

export const { handlers, auth } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/" },
  providers: [
    Google,
    Credentials({
      async authorize(c) {
        const email = String(c?.email ?? "").toLowerCase().trim();
        const password = String(c?.password ?? "");
        if (!email || !hit(`login:${email}`, 5, 15 * 60_000)) return null;
        const u = await db.user.findUnique({ where: { email } });
        const ok = await bcrypt.compare(password, u?.password ?? DUMMY);
        return u?.password && ok ? { id: u.id, email: u.email, name: u.name } : null;
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        if (!profile?.email_verified || !user.email) return false;
        const email = user.email.toLowerCase();
        await db.user.upsert({ where: { email }, update: {}, create: { email, name: user.name } });
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const u = await db.user.findUnique({ where: { email: user.email.toLowerCase() } });
        if (u) token.uid = u.id;
      }
      return token;
    },
    async session({ session, token }) {
      (session.user as { id?: string }).id = token.uid as string | undefined;
      return session;
    },
  },
});
