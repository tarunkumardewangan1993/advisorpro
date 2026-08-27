"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { advisorScope, requireSession } from "@/lib/authz";

/**
 * The old app's SearchController had NO advisor scoping at all, letting any
 * advisor search every other advisor's clients/leads. advisorScope() here
 * closes that gap; ADMIN still sees everything.
 */
export async function search(query: string) {
  const session = await auth();
  requireSession(session);

  const q = query.trim();
  if (!q) return { clients: [], leads: [] };

  const scope = advisorScope(session);

  const [clients, leads] = await Promise.all([
    prisma.client.findMany({
      where: {
        deletedAt: null,
        ...scope,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { mobile: { contains: q, mode: "insensitive" } },
          { clientUid: { contains: q, mode: "insensitive" } },
          { pan: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 20,
    }),
    prisma.lead.findMany({
      where: {
        deletedAt: null,
        ...scope,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { mobile: { contains: q, mode: "insensitive" } },
          { leadUid: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 20,
    }),
  ]);

  return { clients, leads };
}
