import type { Prisma } from "@prisma/client";

const PAD_LENGTH = 3;

/**
 * Atomically reserves the next sequence number for a UID prefix (e.g. "CL", "LD", "POL")
 * and returns the formatted UID, e.g. "CL001". Replaces the old app's race-prone
 * `max(id)+1` scheme with a real counter row incremented inside the caller's transaction.
 */
export async function nextUid(
  tx: Prisma.TransactionClient,
  prefix: string
): Promise<string> {
  const counter = await tx.counter.upsert({
    where: { prefix },
    update: { value: { increment: 1 } },
    create: { prefix, value: 1 },
  });

  return `${prefix}${String(counter.value).padStart(PAD_LENGTH, "0")}`;
}
