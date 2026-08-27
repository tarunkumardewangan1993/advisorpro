import { z } from "zod";

export const leadInputSchema = z.object({
  name: z.string().trim().min(1).max(255),
  mobile: z.string().trim().length(10, "Mobile must be exactly 10 digits"),
  email: z.string().trim().email().optional().nullable().or(z.literal("")),
  pan: z.string().trim().optional().nullable(),
  dob: z.string().optional().nullable(),
  source: z.enum(["REFERRAL", "WALK_IN", "WEBSITE", "OTHER"]),
  notes: z.string().trim().optional().nullable(),
});

export const leadStatusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "IN_PROGRESS", "CONVERTED", "LOST"]),
});

export type LeadInput = z.infer<typeof leadInputSchema>;
