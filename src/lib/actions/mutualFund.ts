"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nextUid } from "@/lib/uid";
import { requireOwnerOrAdmin, requireSession } from "@/lib/authz";
import { mutualFundInputSchema } from "@/lib/validation/mutualFund";

export async function listMutualFundsForClient(clientUid: string) {
  const session = await auth();
  requireSession(session);

  const client = await prisma.client.findFirst({ where: { clientUid, deletedAt: null } });
  if (!client) throw new Error("Client not found");
  requireOwnerOrAdmin(session, client.advisorId);

  return prisma.mutualFund.findMany({
    where: { clientId: client.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
}

export async function createMutualFund(formData: FormData) {
  const session = await auth();
  requireSession(session);

  const parsed = mutualFundInputSchema.parse({
    clientId: formData.get("clientId"),
    fundName: formData.get("fundName"),
    folioNumber: formData.get("folioNumber"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    paymentFrequency: formData.get("paymentFrequency"),
    nextDueDate: formData.get("nextDueDate") || null,
  });

  const client = await prisma.client.findUnique({ where: { id: parsed.clientId } });
  if (!client) throw new Error("Client not found");
  requireOwnerOrAdmin(session, client.advisorId);

  await prisma.$transaction(async (tx) => {
    const mfUid = await nextUid(tx, "MF");
    await tx.mutualFund.create({
      data: {
        mfUid,
        advisorId: client.advisorId,
        clientId: client.id,
        fundName: parsed.fundName,
        folioNumber: parsed.folioNumber,
        type: parsed.type,
        amount: parsed.amount,
        paymentFrequency: parsed.paymentFrequency,
        nextDueDate: parsed.nextDueDate ? new Date(parsed.nextDueDate) : null,
        status: "ACTIVE",
      },
    });
  });

  revalidatePath(`/clients/${client.clientUid}`);
}

export async function updateMutualFund(mfId: string, formData: FormData) {
  const session = await auth();
  requireSession(session);

  const mf = await prisma.mutualFund.findUnique({ where: { id: mfId }, include: { client: true } });
  if (!mf) throw new Error("Mutual fund not found");
  requireOwnerOrAdmin(session, mf.advisorId);

  const parsed = mutualFundInputSchema.partial().parse({
    fundName: formData.get("fundName") || undefined,
    folioNumber: formData.get("folioNumber") || undefined,
    type: formData.get("type") || undefined,
    amount: formData.get("amount") || undefined,
    paymentFrequency: formData.get("paymentFrequency") || undefined,
    nextDueDate: formData.get("nextDueDate") || undefined,
    status: formData.get("status") || undefined,
    clientId: mf.clientId,
  });

  await prisma.mutualFund.update({
    where: { id: mf.id },
    data: {
      ...parsed,
      nextDueDate: parsed.nextDueDate ? new Date(parsed.nextDueDate) : undefined,
      clientId: undefined,
    },
  });

  revalidatePath(`/clients/${mf.client.clientUid}`);
}

export async function deleteMutualFund(mfId: string) {
  const session = await auth();
  requireSession(session);

  const mf = await prisma.mutualFund.findUnique({ where: { id: mfId }, include: { client: true } });
  if (!mf) throw new Error("Mutual fund not found");
  requireOwnerOrAdmin(session, mf.advisorId);

  await prisma.mutualFund.update({ where: { id: mf.id }, data: { deletedAt: new Date() } });

  revalidatePath(`/clients/${mf.client.clientUid}`);
}
