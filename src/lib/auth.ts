import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        userUid: { label: "UID", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const userUid = String(credentials?.userUid ?? "").trim().toUpperCase();
        const password = String(credentials?.password ?? "");
        if (!userUid || !password) return null;

        const user = await prisma.user.findFirst({
          where: { userUid, deletedAt: null },
        });
        if (!user) return null;
        if (user.status !== "ACTIVE") return null;

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          userUid: user.userUid,
          role: user.role,
        };
      },
    }),
  ],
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
});
