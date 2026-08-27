"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nextUid } from "@/lib/uid";
import { requireOwnerOrAdmin, requireSession } from "@/lib/authz";
import { insurancePolicyInputSchema } from "@/lib/validation/insurance";

/**
 * The old app's InsurancePolicyController had NO ownership check at all on
 * index/update/destroy. Every function here resolves the owning client first
 * and calls requireOwnerOrAdmin — that's the fix.
 */
async function loadOwningClient(clientId: string) {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) throw new Error("Client not found");
  return client;
}

export async function listPoliciesForClient(clientUid: string) {
  const session = await auth();
  requireSession(session);

  const client = await prisma.client.findFirst({ where: { clientUid, deletedAt: null } });
  if (!client) throw new Error("Client not found");
  requireOwnerOrAdmin(session, client.advisorId);

  return prisma.insurancePolicy.findMany({
    where: { clientId: client.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
}

export async function createPolicy(formData: FormData) {
  const session = await auth();
  requireSession(session);

  const parsed = insurancePolicyInputSchema.parse({
    clientId: formData.get("clientId"),
    policyType: formData.get("policyType"),
    company: formData.get("company"),
    policyNumber: formData.get("policyNumber"),
    sumAssured: formData.get("sumAssured"),
    premium: formData.get("premium"),
    paymentFrequency: formData.get("paymentFrequency"),
    nextDueDate: formData.get("nextDueDate"),
    maturityDate: formData.get("maturityDate"),
  });

  const client = await loadOwningClient(parsed.clientId);
  requireOwnerOrAdmin(session, client.advisorId);

  await prisma.$transaction(async (tx) => {
    const policyUid = await nextUid(tx, "POL");
    await tx.insurancePolicy.create({
      data: {
        policyUid,
        advisorId: client.advisorId,
        clientId: client.id,
        policyType: parsed.policyType,
        company: parsed.company,
        policyNumber: parsed.policyNumber,
        sumAssured: parsed.sumAssured,
        premium: parsed.premium,
        paymentFrequency: parsed.paymentFrequency,
        nextDueDate: new Date(parsed.nextDueDate),
        maturityDate: new Date(parsed.maturityDate),
        status: "ACTIVE",
      },
    });
  });

  revalidatePath(`/clients/${client.clientUid}`);
}

export async function updatePolicy(policyId: string, formData: FormData) {
  const session = await auth();
  requireSession(session);

  const policy = await prisma.insurancePolicy.findUnique({ where: { id: policyId }, include: { client: true } });
  if (!policy) throw new Error("Policy not found");
  requireOwnerOrAdmin(session, policy.advisorId);

  const parsed = insurancePolicyInputSchema.partial().parse({
    policyType: formData.get("policyType") || undefined,
    company: formData.get("company") || undefined,
    policyNumber: formData.get("policyNumber") || undefined,
    sumAssured: formData.get("sumAssured") || undefined,
    premium: formData.get("premium") || undefined,
    paymentFrequency: formData.get("paymentFrequency") || undefined,
    nextDueDate: formData.get("nextDueDate") || undefined,
    maturityDate: formData.get("maturityDate") || undefined,
    status: formData.get("status") || undefined,
    clientId: policy.clientId,
  });

  await prisma.insurancePolicy.update({
    where: { id: policy.id },
    data: {
      ...parsed,
      nextDueDate: parsed.nextDueDate ? new Date(parsed.nextDueDate) : undefined,
      maturityDate: parsed.maturityDate ? new Date(parsed.maturityDate) : undefined,
      clientId: undefined,
    },
  });

  revalidatePath(`/clients/${policy.client.clientUid}`);
}

export async function deletePolicy(policyId: string) {
  const session = await auth();
  requireSession(session);

  const policy = await prisma.insurancePolicy.findUnique({ where: { id: policyId }, include: { client: true } });
  if (!policy) throw new Error("Policy not found");
  requireOwnerOrAdmin(session, policy.advisorId);

  await prisma.insurancePolicy.update({ where: { id: policy.id }, data: { deletedAt: new Date() } });

  revalidatePath(`/clients/${policy.client.clientUid}`);
}
