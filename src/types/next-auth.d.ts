import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    userUid: string;
    role: "ADMIN" | "ADVISOR";
  }

  interface Session {
    user: {
      id: string;
      userUid: string;
      role: "ADMIN" | "ADVISOR";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    userUid: string;
    role: "ADMIN" | "ADVISOR";
  }
}
