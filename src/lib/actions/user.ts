"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSession } from "@/lib/authz";
import { userCreateSchema, userUpdateSchema } from "@/lib/validation/user";

export async function listUsers() {
  const session = await auth();
  requireSession(session);
  requireAdmin(session);

  return prisma.user.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
}

export async function createUser(formData: FormData) {
  const session = await auth();
  requireSession(session);
  requireAdmin(session);

  const parsed = userCreateSchema.parse({
    name: formData.get("name"),
    userUid: formData.get("userUid"),
    email: formData.get("email"),
    mobile: formData.get("mobile") || null,
    password: formData.get("password"),
    role: formData.get("role"),
  });

  const hashed = await bcrypt.hash(parsed.password, 10);

  await prisma.user.create({
    data: {
      userUid: parsed.userUid.toUpperCase(),
      name: parsed.name,
      email: parsed.email,
      mobile: parsed.mobile || null,
      password: hashed,
      role: parsed.role,
      status: "ACTIVE",
    },
  });

  revalidatePath("/users");
}

export async function updateUser(userId: string, formData: FormData) {
  const session = await auth();
  requireSession(session);
  requireAdmin(session);

  const parsed = userUpdateSchema.parse({
    name: formData.get("name"),
    email: formData.get("email"),
    mobile: formData.get("mobile") || null,
    role: formData.get("role"),
    status: formData.get("status"),
    password: formData.get("password") || "",
  });

  await prisma.user.update({
    where: { id: userId },
    data: {
      name: parsed.name,
      email: parsed.email,
      mobile: parsed.mobile || null,
      role: parsed.role,
      status: parsed.status,
      ...(parsed.password ? { password: await bcrypt.hash(parsed.password, 10) } : {}),
    },
  });

  revalidatePath("/users");
}

export async function deleteUser(userId: string) {
  const session = await auth();
  requireSession(session);
  requireAdmin(session);

  if (session.user.id === userId) throw new Error("Cannot delete your own account");

  await prisma.user.update({ where: { id: userId }, data: { deletedAt: new Date() } });

  revalidatePath("/users");
}
