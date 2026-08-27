import { z } from "zod";

export const insurancePolicyInputSchema = z.object({
  clientId: z.string().uuid(),
  policyType: z.enum(["HEALTH", "TERM"]),
  company: z.string().trim().min(1),
  policyNumber: z.string().trim().min(1),
  sumAssured: z.coerce.number().positive(),
  premium: z.coerce.number().positive(),
  paymentFrequency: z.enum(["MONTHLY", "QUARTERLY", "HALF_YEARLY", "YEARLY", "ONE_TIME"]),
  nextDueDate: z.string().min(1),
  maturityDate: z.string().min(1),
  status: z.enum(["ACTIVE", "INACTIVE", "MATURED"]).optional(),
});

export type InsurancePolicyInput = z.infer<typeof insurancePolicyInputSchema>;
