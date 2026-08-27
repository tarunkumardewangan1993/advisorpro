import { z } from "zod";

export const clientInputSchema = z.object({
  name: z.string().trim().min(1).max(255),
  mobile: z.string().trim().length(10, "Mobile must be exactly 10 digits"),
  dob: z.string().optional().nullable(),
  pan: z.string().trim().optional().nullable(),
  aadhaar: z.string().trim().optional().nullable(),
  address: z.string().trim().min(1),
});

export const clientUpdateSchema = clientInputSchema.extend({
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export type ClientInput = z.infer<typeof clientInputSchema>;
