import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe subset of the NextAuth config: no providers, no bcrypt, no Prisma.
 * middleware.ts imports only this — importing the full config (with Credentials
 * + bcryptjs + Prisma) would push the Edge Function bundle over Vercel's 1MB limit.
 */
export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.userUid = user.userUid;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.userUid = token.userUid as string;
      session.user.role = token.role as "ADMIN" | "ADVISOR";
      return session;
    },
  },
} satisfies NextAuthConfig;
