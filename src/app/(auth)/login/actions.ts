"use server";

import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";

export type LoginState = { error?: string };

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const userUid = String(formData.get("userUid") ?? "");
  const password = String(formData.get("password") ?? "");

  try {
    await signIn("credentials", {
      userUid,
      password,
      redirectTo: "/dashboard",
    });
    return {};
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: "Invalid UID or password." };
    }
    // NEXT_REDIRECT is thrown by signIn on success — rethrow so the redirect happens.
    throw err;
  }
}
