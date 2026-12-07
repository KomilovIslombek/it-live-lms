import type { Request, Response } from "express";
import * as qa from "../services/qa.service.js";
import {
  answerQuestionSchema,
  askQuestionSchema,
  listQuestionsQuerySchema,
} from "../schemas/content.schema.js";
import { parseId, sendValidationError } from "../utils/http.js";
import { rowExists } from "../utils/sql.js";

const me = (req: Request) => Number(req.user?.sub);

export async function listLessonQuestions(req: Request, res: Response) {
  const lessonId = parseId(req.params.id);
  if (lessonId === null) return res.status(400).json({ error: "Invalid id" });

  if (!(await rowExists("lessons", lessonId))) {
    return res.status(404).json({ error: "Lesson not found" });
  }
  return res.status(200).json({ questions: await qa.findByLesson(lessonId) });
}

export async function askQuestion(req: Request, res: Response) {
  const lessonId = parseId(req.params.id);
  if (lessonId === null) return res.status(400).json({ error: "Invalid id" });

  const parsed = askQuestionSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  if (!(await rowExists("lessons", lessonId))) {
    return res.status(404).json({ error: "Lesson not found" });
  }
  const question = await qa.insert(lessonId, me(req), parsed.data.question);
  return res.status(201).json({ question });
}

export async function deleteMyQuestion(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  const question = await qa.findById(id);
  if (!question) return res.status(404).json({ error: "Question not found" });
  if (question.user_id !== me(req)) {
    return res.status(403).json({ error: "This question is not yours" });
  }
  if (question.answer !== null) {
    return res
      .status(409)
      .json({ error: "An answered question can't be deleted" });
  }
  await qa.remove(id);
  return res.status(204).end();
}

export async function listCourseQuestions(req: Request, res: Response) {
  const courseId = parseId(req.params.courseId);
  if (courseId === null) return res.status(400).json({ error: "Invalid id" });

  const parsed = listQuestionsQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  if (!(await rowExists("courses", courseId))) {
    return res.status(404).json({ error: "Course not found" });
  }
  return res.status(200).json({
    questions: await qa.findByCourse(courseId, parsed.data.status),
  });
}

export async function answerQuestion(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  const parsed = answerQuestionSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const question = await qa.answer(id, me(req), parsed.data.answer);
  if (!question) return res.status(404).json({ error: "Question not found" });
  return res.status(200).json({ question });
}

export async function deleteQuestion(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  if (!(await qa.remove(id))) {
    return res.status(404).json({ error: "Question not found" });
  }
  return res.status(204).end();
}
