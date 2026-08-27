"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/authz";

const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.string().trim().email(),
  mobile: z.string().trim().optional().nullable(),
  password: z.string().min(6).optional().or(z.literal("")),
});

export async function getProfile() {
  const session = await auth();
  requireSession(session);
  return prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });
}

export async function updateProfile(formData: FormData) {
  const session = await auth();
  requireSession(session);

  const parsed = profileUpdateSchema.parse({
    name: formData.get("name"),
    email: formData.get("email"),
    mobile: formData.get("mobile") || null,
    password: formData.get("password") || "",
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: parsed.name,
      email: parsed.email,
      mobile: parsed.mobile || null,
      ...(parsed.password ? { password: await bcrypt.hash(parsed.password, 10) } : {}),
    },
  });

  revalidatePath("/profile");
}
