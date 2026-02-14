import { z } from "zod/v4";

export const generateRequestSchema = z.object({
  companyName: z.string().min(1).max(200),
  position: z.string().min(1).max(200),
  question: z.string().min(1).max(1000),
  experienceCardIds: z.array(z.string().uuid()).min(1).max(10),
  maxLength: z.number().int().min(100).max(5000).optional(),
  coverLetterId: z.string().uuid().optional(),
  itemId: z.string().uuid().optional(),
});
