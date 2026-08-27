import { z } from "zod";

export const userCreateSchema = z.object({
  name: z.string().trim().min(1).max(255),
  userUid: z.string().trim().min(1).max(50),
  email: z.string().trim().email(),
  mobile: z.string().trim().optional().nullable(),
  password: z.string().min(6),
  role: z.enum(["ADMIN", "ADVISOR"]),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.string().trim().email(),
  mobile: z.string().trim().optional().nullable(),
  role: z.enum(["ADMIN", "ADVISOR"]),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  password: z.string().min(6).optional().or(z.literal("")),
});

export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
