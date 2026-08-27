"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { advisorScope, requireSession } from "@/lib/authz";

export async function getDashboardMetrics() {
  const session = await auth();
  requireSession(session);
  const scope = advisorScope(session);

  const [clientCount, policyCount, mfCount, upcomingFollowups] = await Promise.all([
    prisma.client.count({ where: { deletedAt: null, ...scope } }),
    prisma.insurancePolicy.count({ where: { deletedAt: null, ...scope } }),
    prisma.mutualFund.count({ where: { deletedAt: null, ...scope } }),
    prisma.interaction.findMany({
      where: {
        deletedAt: null,
        nextFollowup: { gte: new Date(new Date().toDateString()) },
        ...scope,
      },
      include: { client: true },
      orderBy: { nextFollowup: "asc" },
      take: 5,
    }),
  ]);

  return { clientCount, policyCount, mfCount, upcomingFollowups };
}
