import type { Request, Response } from "express";
import * as submissions from "../services/submission.service.js";
import {
  gradeSubmissionSchema,
  listSubmissionsQuerySchema,
  submitHomeworkSchema,
} from "../schemas/content.schema.js";
import { parseId, sendValidationError } from "../utils/http.js";
import { rowExists } from "../utils/sql.js";
import { fileRows } from "../utils/upload.js";

const me = (req: Request) => Number(req.user?.sub);

export async function submitHomework(req: Request, res: Response) {
  const exerciseId = parseId(req.params.id);
  if (exerciseId === null) return res.status(400).json({ error: "Invalid id" });

  const parsed = submitHomeworkSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const files = fileRows(req, "files");
  if (!parsed.data.answer && files.length === 0) {
    return res.status(400).json({
      error: "Invalid request",
      details: { answer: ["Write an answer or attach a file"] },
    });
  }

  if (!(await rowExists("exercises", exerciseId))) {
    return res.status(404).json({ error: "Exercise not found" });
  }

  const submission = await submissions.insert(exerciseId, me(req), {
    ...parsed.data,
    files,
  });
  return res.status(201).json({ submission });
}

export async function listMyExerciseSubmissions(req: Request, res: Response) {
  const exerciseId = parseId(req.params.id);
  if (exerciseId === null) return res.status(400).json({ error: "Invalid id" });

  if (!(await rowExists("exercises", exerciseId))) {
    return res.status(404).json({ error: "Exercise not found" });
  }
  return res
    .status(200)
    .json({ submissions: await submissions.findMine(exerciseId, me(req)) });
}

export async function listMySubmissions(req: Request, res: Response) {
  return res
    .status(200)
    .json({ submissions: await submissions.findAllMine(me(req)) });
}

export async function listCourseSubmissions(req: Request, res: Response) {
  const courseId = parseId(req.params.courseId);
  if (courseId === null) return res.status(400).json({ error: "Invalid id" });

  const parsed = listSubmissionsQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  if (!(await rowExists("courses", courseId))) {
    return res.status(404).json({ error: "Course not found" });
  }
  return res.status(200).json({
    submissions: await submissions.findByCourse(courseId, parsed.data.status),
  });
}

export async function getSubmission(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  const submission = await submissions.findById(id);
  if (!submission)
    return res.status(404).json({ error: "Submission not found" });
  return res.status(200).json({ submission });
}

export async function gradeSubmission(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  const parsed = gradeSubmissionSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const submission = await submissions.grade(id, me(req), parsed.data);
  if (!submission)
    return res.status(404).json({ error: "Submission not found" });
  return res.status(200).json({ submission });
}
