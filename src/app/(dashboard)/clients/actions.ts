"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nextUid } from "@/lib/uid";
import { advisorScope, requireOwnerOrAdmin, requireAdmin, requireSession } from "@/lib/authz";
import { clientInputSchema, clientUpdateSchema } from "@/lib/validation/client";

export async function listClients() {
  const session = await auth();
  requireSession(session);

  return prisma.client.findMany({
    where: { deletedAt: null, ...advisorScope(session) },
    include: { insurancePolicies: { where: { deletedAt: null } }, mutualFunds: { where: { deletedAt: null } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getClient(clientUid: string) {
  const session = await auth();
  requireSession(session);

  const client = await prisma.client.findFirst({ where: { clientUid, deletedAt: null } });
  if (!client) return null;
  requireOwnerOrAdmin(session, client.advisorId);
  return client;
}

export async function createClient(formData: FormData) {
  const session = await auth();
  requireSession(session);

  const parsed = clientInputSchema.parse({
    name: formData.get("name"),
    mobile: formData.get("mobile"),
    dob: formData.get("dob") || null,
    pan: formData.get("pan") || null,
    aadhaar: formData.get("aadhaar") || null,
    address: formData.get("address"),
  });

  await prisma.$transaction(async (tx) => {
    const clientUid = await nextUid(tx, "CL");
    await tx.client.create({
      data: {
        clientUid,
        advisorId: session.user.id,
        name: parsed.name,
        mobile: parsed.mobile,
        dob: parsed.dob ? new Date(parsed.dob) : null,
        pan: parsed.pan?.toUpperCase() || null,
        aadhaar: parsed.aadhaar || null,
        address: parsed.address,
        status: "ACTIVE",
      },
    });
  });

  revalidatePath("/clients");
}

export async function updateClient(clientUid: string, formData: FormData) {
  const session = await auth();
  requireSession(session);

  const existing = await prisma.client.findFirst({ where: { clientUid, deletedAt: null } });
  if (!existing) throw new Error("Client not found");
  requireOwnerOrAdmin(session, existing.advisorId);

  const parsed = clientUpdateSchema.parse({
    name: formData.get("name"),
    mobile: formData.get("mobile"),
    dob: formData.get("dob") || null,
    pan: formData.get("pan") || null,
    aadhaar: formData.get("aadhaar") || null,
    address: formData.get("address"),
    status: formData.get("status") || undefined,
  });

  await prisma.client.update({
    where: { id: existing.id },
    data: {
      name: parsed.name,
      mobile: parsed.mobile,
      dob: parsed.dob ? new Date(parsed.dob) : null,
      pan: parsed.pan?.toUpperCase() || null,
      aadhaar: parsed.aadhaar || null,
      address: parsed.address,
      status: parsed.status,
    },
  });

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientUid}`);
}

/** Soft-deletes a client and cascades the soft delete to its policies/funds/interactions. */
export async function deleteClient(clientUid: string) {
  const session = await auth();
  requireSession(session);

  const existing = await prisma.client.findFirst({ where: { clientUid, deletedAt: null } });
  if (!existing) throw new Error("Client not found");
  requireOwnerOrAdmin(session, existing.advisorId);

  const now = new Date();
  await prisma.$transaction([
    prisma.client.update({ where: { id: existing.id }, data: { deletedAt: now } }),
    prisma.insurancePolicy.updateMany({ where: { clientId: existing.id, deletedAt: null }, data: { deletedAt: now } }),
    prisma.mutualFund.updateMany({ where: { clientId: existing.id, deletedAt: null }, data: { deletedAt: now } }),
    prisma.interaction.updateMany({ where: { clientId: existing.id, deletedAt: null }, data: { deletedAt: now } }),
  ]);

  revalidatePath("/clients");
}

/** Converts an active client back into a lead, carrying the mobile/name/advisor forward. */
export async function revertClientToLead(clientUid: string) {
  const session = await auth();
  requireSession(session);

  const client = await prisma.client.findFirst({ where: { clientUid, deletedAt: null } });
  if (!client) throw new Error("Client not found");
  requireOwnerOrAdmin(session, client.advisorId);

  const now = new Date();
  await prisma.$transaction(async (tx) => {
    const leadUid = await nextUid(tx, "LD");
    await tx.lead.create({
      data: {
        leadUid,
        advisorId: client.advisorId,
        name: client.name,
        mobile: client.mobile,
        status: "CONTACTED",
        source: "OTHER",
        notes: "Reverted from Active Client status",
        revertedFromClientId: client.id,
      },
    });

    await tx.insurancePolicy.updateMany({ where: { clientId: client.id, deletedAt: null }, data: { deletedAt: now } });
    await tx.mutualFund.updateMany({ where: { clientId: client.id, deletedAt: null }, data: { deletedAt: now } });
    await tx.interaction.updateMany({ where: { clientId: client.id, deletedAt: null }, data: { deletedAt: now } });
    await tx.client.update({ where: { id: client.id }, data: { deletedAt: now } });
  });

  revalidatePath("/clients");
  revalidatePath("/leads");
}

export async function listTrashedClients() {
  const session = await auth();
  requireSession(session);

  return prisma.client.findMany({
    where: { deletedAt: { not: null }, ...advisorScope(session) },
    include: { insurancePolicies: true, mutualFunds: true },
    orderBy: { deletedAt: "desc" },
  });
}

export async function restoreClient(clientUid: string) {
  const session = await auth();
  requireSession(session);

  const client = await prisma.client.findFirst({ where: { clientUid, deletedAt: { not: null } } });
  if (!client) throw new Error("Client not found");
  requireOwnerOrAdmin(session, client.advisorId);

  await prisma.$transaction([
    prisma.client.update({ where: { id: client.id }, data: { deletedAt: null } }),
    prisma.insurancePolicy.updateMany({ where: { clientId: client.id }, data: { deletedAt: null } }),
    prisma.mutualFund.updateMany({ where: { clientId: client.id }, data: { deletedAt: null } }),
    prisma.interaction.updateMany({ where: { clientId: client.id }, data: { deletedAt: null } }),
  ]);

  revalidatePath("/clients");
  revalidatePath("/clients/trashed");
}

/** Permanently deletes a client and all child records. ADMIN only — no owner override. */
export async function forceDeleteClient(clientUid: string) {
  const session = await auth();
  requireSession(session);
  requireAdmin(session);

  const client = await prisma.client.findFirst({ where: { clientUid } });
  if (!client) throw new Error("Client not found");

  await prisma.client.delete({ where: { id: client.id } });

  revalidatePath("/clients");
  revalidatePath("/clients/trashed");
}
