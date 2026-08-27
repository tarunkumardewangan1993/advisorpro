import { z } from "zod";

export const mutualFundInputSchema = z.object({
  clientId: z.string().uuid(),
  fundName: z.string().trim().min(1),
  folioNumber: z.string().trim().min(1),
  type: z.enum(["SIP", "LUMPSUM"]),
  amount: z.coerce.number().positive(),
  paymentFrequency: z.enum(["MONTHLY", "QUARTERLY", "HALF_YEARLY", "YEARLY", "ONE_TIME"]),
  nextDueDate: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export type MutualFundInput = z.infer<typeof mutualFundInputSchema>;
