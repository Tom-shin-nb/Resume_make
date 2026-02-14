import { z } from "zod/v4";

export const createExperienceCardSchema = z.object({
  title: z.string().min(1).max(200),
  customer_primary: z.string().max(2000).optional().default(""),
  customer_secondary: z.string().max(2000).optional().default(""),
  customer_tertiary: z.string().max(2000).optional().default(""),
  company: z.string().max(2000).optional().default(""),
  competition: z.string().max(2000).optional().default(""),
  product: z.string().max(2000).optional().default(""),
  place: z.string().max(2000).optional().default(""),
  price: z.string().max(2000).optional().default(""),
  promotion: z.string().max(2000).optional().default(""),
  tags: z.array(z.string().max(50)).max(20).optional().default([]),
});
