import { z } from "zod";
import { idSchema } from "./common.schema.js";

export const publicCoursesQuerySchema = z.object({
  category_id: idSchema.optional(),
  level_id: idSchema.optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(8),
});

export const publicCourseParamsSchema = z.object({
  id: idSchema,
});

export const publicMentorsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(24).default(12),
});

export type PublicCoursesQuery = z.infer<typeof publicCoursesQuerySchema>;
export type PublicMentorsQuery = z.infer<typeof publicMentorsQuerySchema>;
