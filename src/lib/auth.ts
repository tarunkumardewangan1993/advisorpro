import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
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
});
