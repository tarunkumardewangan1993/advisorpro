"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { advisorScope, requireSession } from "@/lib/authz";

export async function getExpiryReport(days = 60) {
  const session = await auth();
  requireSession(session);
  const scope = advisorScope(session);

  const today = new Date(new Date().toDateString());
  const target = new Date(today);
  target.setDate(target.getDate() + days);

  const [policies, mutualFunds] = await Promise.all([
    prisma.insurancePolicy.findMany({
      where: { status: "ACTIVE", deletedAt: null, nextDueDate: { gte: today, lte: target }, ...scope },
      include: { client: true },
      orderBy: { nextDueDate: "asc" },
    }),
    prisma.mutualFund.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        nextDueDate: { gte: today, lte: target, not: null },
        ...scope,
      },
      include: { client: true },
      orderBy: { nextDueDate: "asc" },
    }),
  ]);

  return { policies, mutualFunds };
}
