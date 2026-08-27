"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nextUid } from "@/lib/uid";
import { advisorScope, requireOwnerOrAdmin, requireSession } from "@/lib/authz";
import { leadInputSchema, leadStatusSchema } from "@/lib/validation/lead";

export async function listLeads() {
  const session = await auth();
  requireSession(session);

  return prisma.lead.findMany({
    where: { deletedAt: null, ...advisorScope(session) },
    orderBy: { createdAt: "desc" },
  });
}

export async function createLead(formData: FormData) {
  const session = await auth();
  requireSession(session);

  const parsed = leadInputSchema.parse({
    name: formData.get("name"),
    mobile: formData.get("mobile"),
    email: formData.get("email") || null,
    pan: formData.get("pan") || null,
    dob: formData.get("dob") || null,
    source: formData.get("source"),
    notes: formData.get("notes") || null,
  });

  await prisma.$transaction(async (tx) => {
    const leadUid = await nextUid(tx, "LD");
    await tx.lead.create({
      data: {
        leadUid,
        advisorId: session.user.id,
        name: parsed.name,
        mobile: parsed.mobile,
        email: parsed.email || null,
        pan: parsed.pan?.toUpperCase() || null,
        dob: parsed.dob ? new Date(parsed.dob) : null,
        source: parsed.source,
        notes: parsed.notes || null,
        status: "NEW",
      },
    });
  });

  revalidatePath("/leads");
}

export async function updateLead(leadUid: string, formData: FormData) {
  const session = await auth();
  requireSession(session);

  const existing = await prisma.lead.findFirst({ where: { leadUid, deletedAt: null } });
  if (!existing) throw new Error("Lead not found");
  requireOwnerOrAdmin(session, existing.advisorId);

  const parsed = leadInputSchema.parse({
    name: formData.get("name"),
    mobile: formData.get("mobile"),
    email: formData.get("email") || null,
    pan: formData.get("pan") || null,
    dob: formData.get("dob") || null,
    source: formData.get("source"),
    notes: formData.get("notes") || null,
  });

  await prisma.lead.update({
    where: { id: existing.id },
    data: {
      name: parsed.name,
      mobile: parsed.mobile,
      email: parsed.email || null,
      pan: parsed.pan?.toUpperCase() || null,
      dob: parsed.dob ? new Date(parsed.dob) : null,
      source: parsed.source,
      notes: parsed.notes || null,
    },
  });

  revalidatePath("/leads");
}

/**
 * Updates lead status; converting to CONVERTED creates the linked Client
 * (via a real FK, unlike the old app's mobile-matching heuristic).
 */
export async function updateLeadStatus(leadUid: string, formData: FormData) {
  const session = await auth();
  requireSession(session);

  const lead = await prisma.lead.findFirst({
    where: { leadUid, deletedAt: null },
    include: { convertedToClient: true },
  });
  if (!lead) throw new Error("Lead not found");
  requireOwnerOrAdmin(session, lead.advisorId);

  const { status } = leadStatusSchema.parse({ status: formData.get("status") });

  if (status === "CONVERTED" && !lead.convertedToClient) {
    await prisma.$transaction(async (tx) => {
      const clientUid = await nextUid(tx, "CL");
      await tx.client.create({
        data: {
          clientUid,
          advisorId: lead.advisorId,
          name: lead.name,
          mobile: lead.mobile,
          dob: lead.dob,
          pan: lead.pan,
          aadhaar: null,
          address: "N/A (Auto-converted from Lead)",
          status: "ACTIVE",
          convertedFromLeadId: lead.id,
        },
      });
      await tx.lead.update({ where: { id: lead.id }, data: { status } });
    });
  } else {
    await prisma.lead.update({ where: { id: lead.id }, data: { status } });
  }

  revalidatePath("/leads");
  revalidatePath("/clients");
}

export async function deleteLead(leadUid: string) {
  const session = await auth();
  requireSession(session);

  const existing = await prisma.lead.findFirst({ where: { leadUid, deletedAt: null } });
  if (!existing) throw new Error("Lead not found");
  requireOwnerOrAdmin(session, existing.advisorId);

  await prisma.lead.update({ where: { id: existing.id }, data: { deletedAt: new Date() } });

  revalidatePath("/leads");
}
