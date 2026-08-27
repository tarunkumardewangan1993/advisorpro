import { z } from "zod";

export const interactionInputSchema = z.object({
  clientId: z.string().uuid(),
  date: z.string().min(1),
  type: z.enum(["CALL", "MEETING"]),
  notes: z.string().trim().min(1),
  nextFollowup: z.string().optional().nullable(),
});

export type InteractionInput = z.infer<typeof interactionInputSchema>;
