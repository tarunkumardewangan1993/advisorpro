"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { advisorScope, requireOwnerOrAdmin, requireSession } from "@/lib/authz";
import { interactionInputSchema } from "@/lib/validation/interaction";

export async function listInteractionsForClient(clientUid: string) {
  const session = await auth();
  requireSession(session);

  const client = await prisma.client.findFirst({ where: { clientUid, deletedAt: null } });
  if (!client) throw new Error("Client not found");
  requireOwnerOrAdmin(session, client.advisorId);

  return prisma.interaction.findMany({
    where: { clientId: client.id, deletedAt: null },
    orderBy: { date: "desc" },
  });
}

export async function createInteraction(formData: FormData) {
  const session = await auth();
  requireSession(session);

  const parsed = interactionInputSchema.parse({
    clientId: formData.get("clientId"),
    date: formData.get("date"),
    type: formData.get("type"),
    notes: formData.get("notes"),
    nextFollowup: formData.get("nextFollowup") || null,
  });

  const client = await prisma.client.findUnique({ where: { id: parsed.clientId } });
  if (!client) throw new Error("Client not found");
  requireOwnerOrAdmin(session, client.advisorId);

  await prisma.interaction.create({
    data: {
      advisorId: client.advisorId,
      clientId: client.id,
      date: new Date(parsed.date),
      type: parsed.type,
      notes: parsed.notes,
      nextFollowup: parsed.nextFollowup ? new Date(parsed.nextFollowup) : null,
    },
  });

  revalidatePath(`/clients/${client.clientUid}`);
  revalidatePath("/followups");
}

export async function updateInteraction(interactionId: string, formData: FormData) {
  const session = await auth();
  requireSession(session);

  const interaction = await prisma.interaction.findUnique({
    where: { id: interactionId },
    include: { client: true },
  });
  if (!interaction) throw new Error("Interaction not found");
  requireOwnerOrAdmin(session, interaction.advisorId);

  const parsed = interactionInputSchema.partial().parse({
    date: formData.get("date") || undefined,
    type: formData.get("type") || undefined,
    notes: formData.get("notes") || undefined,
    nextFollowup: formData.get("nextFollowup") || undefined,
    clientId: interaction.clientId,
  });

  await prisma.interaction.update({
    where: { id: interaction.id },
    data: {
      ...parsed,
      date: parsed.date ? new Date(parsed.date) : undefined,
      nextFollowup: parsed.nextFollowup ? new Date(parsed.nextFollowup) : undefined,
      clientId: undefined,
    },
  });

  revalidatePath(`/clients/${interaction.client.clientUid}`);
  revalidatePath("/followups");
}

export async function deleteInteraction(interactionId: string) {
  const session = await auth();
  requireSession(session);

  const interaction = await prisma.interaction.findUnique({
    where: { id: interactionId },
    include: { client: true },
  });
  if (!interaction) throw new Error("Interaction not found");
  requireOwnerOrAdmin(session, interaction.advisorId);

  await prisma.interaction.update({ where: { id: interaction.id }, data: { deletedAt: new Date() } });

  revalidatePath(`/clients/${interaction.client.clientUid}`);
  revalidatePath("/followups");
}

export async function listAllFollowups() {
  const session = await auth();
  requireSession(session);

  return prisma.interaction.findMany({
    where: {
      deletedAt: null,
      nextFollowup: { gte: new Date(new Date().toDateString()) },
      ...advisorScope(session),
    },
    include: { client: true },
    orderBy: { nextFollowup: "asc" },
  });
}
