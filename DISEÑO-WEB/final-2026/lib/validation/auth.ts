import { z } from "zod";

export const authSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});

export const paramsSchema = z.object({
  page: z.coerce.number().int().min(1).max(500).default(1),
  q: z.string().trim().max(100).optional(),
});
