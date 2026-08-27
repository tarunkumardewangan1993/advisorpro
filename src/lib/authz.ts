import type { Session } from "next-auth";

export class ForbiddenError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export function requireSession(session: Session | null): asserts session is Session {
  if (!session?.user) {
    throw new UnauthorizedError();
  }
}

/**
 * Enforces the same rule the old app applied inconsistently (only on some resources):
 * ADMIN can access anything; ADVISOR can only access resources they own (advisorId
 * matches their own user id). Call this on every Client/Lead/InsurancePolicy/
 * MutualFund/Interaction/Search access — it's what closes the old app's gaps where
 * these checks were missing entirely on Insurance/MutualFund/Interaction/Search.
 */
export function requireOwnerOrAdmin(session: Session, resourceAdvisorId: string): void {
  if (session.user.role === "ADMIN") return;
  if (session.user.id === resourceAdvisorId) return;
  throw new ForbiddenError();
}

export function requireAdmin(session: Session): void {
  if (session.user.role !== "ADMIN") {
    throw new ForbiddenError();
  }
}

/** Scope filter to AND into a Prisma `where` clause for list queries. */
export function advisorScope(session: Session): { advisorId?: string } {
  return session.user.role === "ADMIN" ? {} : { advisorId: session.user.id };
}
