import pool from "../db.js";
import { findById as findLesson } from "./lesson.service.js";
import { findByLesson as findExercises } from "./exercise.service.js";
import { percent } from "./enrollment.service.js";
import type { SubmitAttemptInput } from "../schemas/content.schema.js";

interface MyCourseRow {
  id: number;
  title: string;
  description: string;
  banner: string;
  category: string;
  level: string;
  enrolled_at: Date;
  lessons_done: number;
  lessons_total: number;
}

const LESSONS_TOTAL = `(SELECT COUNT(*)::int FROM lessons ls
    JOIN sections s ON s.id = ls.section_id
    WHERE s.course_id = c.id)`;
const LESSONS_DONE = `(SELECT COUNT(*)::int FROM lesson_progress lp
    JOIN lessons ls ON ls.id = lp.lesson_id
    JOIN sections s ON s.id = ls.section_id
    WHERE s.course_id = c.id AND lp.user_id = $1)`;

export async function findMyCourses(userId: number) {
  const { rows } = await pool.query<MyCourseRow>(
    `SELECT c.id, c.title, c.description, c.banner,
        cat.title AS category, l.title AS level, uc.created_at AS enrolled_at,
        ${LESSONS_DONE} AS lessons_done, ${LESSONS_TOTAL} AS lessons_total
      FROM user_courses uc
      JOIN courses c ON c.id = uc.course_id
      JOIN categories cat ON cat.id = c.category_id
      JOIN levels l ON l.id = c.level_id
      WHERE uc.user_id = $1 AND c.status
      ORDER BY uc.created_at DESC`,
    [userId],
  );
  return rows.map((row) => ({
    ...row,
    progress_percent: percent(row.lessons_done, row.lessons_total),
  }));
}

interface LessonRow {
  id: number;
  section_id: number;
  title: string;
  video_url: string | null;
  position: number;
  completed: boolean;
}

export async function findMyCourse(courseId: number, userId: number) {
  const [courseResult, sectionsResult, lessonsResult] = await Promise.all([
    pool.query<MyCourseRow>(
      `SELECT c.id, c.title, c.description, c.banner, c.intro_video,
          cat.title AS category, l.title AS level, uc.created_at AS enrolled_at,
          ${LESSONS_DONE} AS lessons_done, ${LESSONS_TOTAL} AS lessons_total
        FROM courses c
        JOIN user_courses uc ON uc.course_id = c.id AND uc.user_id = $1
        JOIN categories cat ON cat.id = c.category_id
        JOIN levels l ON l.id = c.level_id
        WHERE c.id = $2`,
      [userId, courseId],
    ),
    pool.query<{ id: number; title: string; position: number }>(
      `SELECT id, title, position FROM sections
        WHERE course_id = $1 ORDER BY position, id`,
      [courseId],
    ),
    pool.query<LessonRow>(
      `SELECT ls.id, ls.section_id, ls.title, ls.video_url, ls.position,
          EXISTS (SELECT 1 FROM lesson_progress lp
            WHERE lp.lesson_id = ls.id AND lp.user_id = $2) AS completed
        FROM lessons ls
        JOIN sections s ON s.id = ls.section_id
        WHERE s.course_id = $1
        ORDER BY ls.position, ls.id`,
      [courseId, userId],
    ),
  ]);

  const course = courseResult.rows[0];
  if (!course) return null;

  const sections = sectionsResult.rows.map((section) => ({
    ...section,
    lessons: lessonsResult.rows.filter((l) => l.section_id === section.id),
  }));

  return {
    ...course,
    progress_percent: percent(course.lessons_done, course.lessons_total),
    sections,
  };
}

export async function findMyLesson(lessonId: number, userId: number) {
  const lesson = await findLesson(lessonId);
  if (!lesson) return null;

  const [exercises, examsResult, progressResult] = await Promise.all([
    findExercises(lessonId),
    pool.query<{
      id: number;
      title: string;
      pass_percent: number;
      questions_count: number;
      my_attempts: number;
      passed: boolean;
    }>(
      `SELECT e.id, e.title, e.pass_percent,
          (SELECT COUNT(*)::int FROM exam_questions q WHERE q.exam_id = e.id) AS questions_count,
          (SELECT COUNT(*)::int FROM exam_attempts a
            WHERE a.exam_id = e.id AND a.user_id = $2) AS my_attempts,
          EXISTS (SELECT 1 FROM exam_attempts a
            WHERE a.exam_id = e.id AND a.user_id = $2 AND a.passed) AS passed
        FROM exams e WHERE e.lesson_id = $1 ORDER BY e.id`,
      [lessonId, userId],
    ),
    pool.query<{ completed_at: Date }>(
      "SELECT completed_at FROM lesson_progress WHERE lesson_id = $1 AND user_id = $2",
      [lessonId, userId],
    ),
  ]);

  const { rows: latest } = await pool.query<{
    exercise_id: number;
    id: number;
    status: string;
    score: number | null;
    feedback: string | null;
    created_at: Date;
  }>(
    `SELECT DISTINCT ON (exercise_id) exercise_id, id, status, score, feedback, created_at
      FROM exercise_submissions
      WHERE user_id = $1 AND exercise_id = ANY($2::int[])
      ORDER BY exercise_id, id DESC`,
    [userId, exercises.map((exercise) => exercise.id)],
  );
  const lastOf = new Map(latest.map((row) => [row.exercise_id, row]));

  return {
    ...lesson,
    exercises: exercises.map((exercise) => {
      const last = lastOf.get(exercise.id);
      return {
        ...exercise,
        last_submission: last
          ? {
              id: last.id,
              status: last.status,
              score: last.score,
              feedback: last.feedback,
              created_at: last.created_at,
            }
          : null,
      };
    }),
    exams: examsResult.rows,
    completed: progressResult.rows.length > 0,
    completed_at: progressResult.rows[0]?.completed_at ?? null,
  };
}

export async function completeLesson(lessonId: number, userId: number) {
  await pool.query(
    `INSERT INTO lesson_progress (user_id, lesson_id) VALUES ($1, $2)
      ON CONFLICT (user_id, lesson_id) DO NOTHING`,
    [userId, lessonId],
  );
}

export async function uncompleteLesson(lessonId: number, userId: number) {
  await pool.query(
    "DELETE FROM lesson_progress WHERE lesson_id = $1 AND user_id = $2",
    [lessonId, userId],
  );
}

export async function findExamForStudent(examId: number, userId: number) {
  const [examResult, questionsResult] = await Promise.all([
    pool.query<{
      id: number;
      lesson_id: number;
      title: string;
      pass_percent: number;
      my_attempts: number;
    }>(
      `SELECT e.id, e.lesson_id, e.title, e.pass_percent,
          (SELECT COUNT(*)::int FROM exam_attempts a
            WHERE a.exam_id = e.id AND a.user_id = $2) AS my_attempts
        FROM exams e WHERE e.id = $1`,
      [examId, userId],
    ),
    pool.query(
      `SELECT id, question, answer_a, answer_b, answer_c, answer_d, position
        FROM exam_questions WHERE exam_id = $1 ORDER BY position, id`,
      [examId],
    ),
  ]);
  const exam = examResult.rows[0];
  if (!exam) return null;
  return { ...exam, questions: questionsResult.rows };
}

export async function submitAttempt(
  examId: number,
  userId: number,
  input: SubmitAttemptInput,
) {
  const [examResult, questionsResult] = await Promise.all([
    pool.query<{ pass_percent: number }>(
      "SELECT pass_percent FROM exams WHERE id = $1",
      [examId],
    ),
    pool.query<{ id: number; correct_answer: string }>(
      "SELECT id, correct_answer FROM exam_questions WHERE exam_id = $1",
      [examId],
    ),
  ]);
  const exam = examResult.rows[0];
  if (!exam) return null;
  const questions = questionsResult.rows;
  if (questions.length === 0) return "no-questions" as const;

  const given = new Map(input.answers.map((a) => [a.question_id, a.answer]));
  const correct = questions.filter(
    (q) => given.get(q.id) === q.correct_answer,
  ).length;
  const wrong = questions.length - correct;
  const score = percent(correct, questions.length);
  const passed = score >= exam.pass_percent;

  const { rows } = await pool.query<{
    id: number;
    started_at: Date;
    finished_at: Date;
  }>(
    `INSERT INTO exam_attempts (exam_id, user_id, correct_count, wrong_count, passed, finished_at)
      VALUES ($1, $2, $3, $4, $5, now())
      RETURNING id, started_at, finished_at`,
    [examId, userId, correct, wrong, passed],
  );
  const attempt = rows[0];
  if (!attempt) throw new Error("INSERT INTO exam_attempts returned no row");

  return {
    id: attempt.id,
    exam_id: examId,
    correct_count: correct,
    wrong_count: wrong,
    total: questions.length,
    score_percent: score,
    pass_percent: exam.pass_percent,
    passed,
    started_at: attempt.started_at,
    finished_at: attempt.finished_at,
  };
}
