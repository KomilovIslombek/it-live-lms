import type { Request, Response } from "express";
import * as publicData from "../services/public.service.js";
import {
  publicCourseParamsSchema,
  publicCoursesQuerySchema,
  publicMentorsQuerySchema,
} from "../schemas/public.schema.js";
import { sendValidationError } from "../utils/http.js";

export async function listPublicCourses(req: Request, res: Response) {
  const parsed = publicCoursesQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const { courses, total } = await publicData.findCourses(parsed.data);
  return res.status(200).json({
    courses,
    total,
    page: parsed.data.page,
    limit: parsed.data.limit,
  });
}

export async function getPublicCourse(req: Request, res: Response) {
  const parsed = publicCourseParamsSchema.safeParse(req.params);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const course = await publicData.findCourseById(parsed.data.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  return res.status(200).json({ course });
}

export async function listPublicCategories(_req: Request, res: Response) {
  const categories = await publicData.findCategories();
  return res.status(200).json({ categories });
}

export async function listPublicLevels(_req: Request, res: Response) {
  const levels = await publicData.findLevels();
  return res.status(200).json({ levels });
}

export async function getPublicStats(_req: Request, res: Response) {
  const stats = await publicData.findStats();
  return res.status(200).json({ stats });
}

export async function listPublicMentors(req: Request, res: Response) {
  const parsed = publicMentorsQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const mentors = await publicData.findMentors(parsed.data);
  return res.status(200).json({ mentors });
}
