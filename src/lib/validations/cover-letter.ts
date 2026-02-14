import { z } from "zod/v4";

export const createCoverLetterSchema = z.object({
  companyName: z.string().min(1).max(200),
  position: z.string().min(1).max(200),
  items: z.array(z.object({ question: z.string().min(1).max(1000) })).min(1).max(20),
});

export const updateCoverLetterSchema = z.object({
  items: z.array(z.object({
    id: z.string().uuid(),
    edited_content: z.string().max(10000).nullable(),
  })).optional(),
  status: z.enum(["draft", "completed"]).optional(),
});
