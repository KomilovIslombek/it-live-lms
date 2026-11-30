import { z } from "zod";
import { idSchema } from "./common.schema.js";

export const publicCoursesQuerySchema = z.object({
  category_id: idSchema.optional(),
  limit: z.coerce.number().int().min(1).max(24).default(8),
});

export const publicMentorsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(24).default(12),
});

export type PublicCoursesQuery = z.infer<typeof publicCoursesQuerySchema>;
export type PublicMentorsQuery = z.infer<typeof publicMentorsQuerySchema>;
