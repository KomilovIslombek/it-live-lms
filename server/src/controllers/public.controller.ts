import type { Request, Response } from "express";
import * as publicData from "../services/public.service.js";
import {
  publicCoursesQuerySchema,
  publicMentorsQuerySchema,
} from "../schemas/public.schema.js";
import { sendValidationError } from "../utils/http.js";

export async function listPublicCourses(req: Request, res: Response) {
  const parsed = publicCoursesQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const { courses, total } = await publicData.findCourses(parsed.data);
  return res.status(200).json({ courses, total });
}

export async function listPublicCategories(_req: Request, res: Response) {
  const categories = await publicData.findCategories();
  return res.status(200).json({ categories });
}

export async function listPublicMentors(req: Request, res: Response) {
  const parsed = publicMentorsQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const mentors = await publicData.findMentors(parsed.data);
  return res.status(200).json({ mentors });
}
