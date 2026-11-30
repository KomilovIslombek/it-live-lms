import pool from "../db.js";
import { withTransaction } from "../utils/sql.js";
import type {
  GradeSubmissionInput,
  SubmitHomeworkInput,
} from "../schemas/content.schema.js";

export type SubmissionStatus = "pending" | "accepted" | "rejected";

export interface Submission {
  id: number;
  exercise_id: number;
  exercise: string;
  lesson_id: number;
  lesson: string;
  course_id: number;
  course: string;
  user_id: number;
  student: string;
  answer: string | null;
  status: SubmissionStatus;
  score: number | null;
  feedback: string | null;
  graded_by: number | null;
  grader: string | null;
  graded_at: Date | null;
  files: {
    id: number;
    file_name: string;
    file_path: string;
    mime_type: string | null;
    file_size: number | null;
  }[];
  created_at: Date;
}

const SELECT_SUBMISSIONS = `
  SELECT es.id, es.exercise_id, x.title AS exercise,
    l.id AS lesson_id, l.title AS lesson, c.id AS course_id, c.title AS course,
    es.user_id, u.full_name AS student, es.answer, es.status, es.score,
    es.feedback, es.graded_by, g.full_name AS grader, es.graded_at,
    COALESCE(
      json_agg(json_build_object(
        'id', f.id, 'file_name', f.file_name, 'file_path', f.file_path,
        'mime_type', f.mime_type, 'file_size', f.file_size
      ) ORDER BY f.id) FILTER (WHERE f.id IS NOT NULL),
      '[]'
    ) AS files,
    es.created_at
  FROM exercise_submissions es
  JOIN exercises x ON x.id = es.exercise_id
  JOIN lessons l ON l.id = x.lesson_id
  JOIN sections s ON s.id = l.section_id
  JOIN courses c ON c.id = s.course_id
  JOIN users u ON u.id = es.user_id
  LEFT JOIN users g ON g.id = es.graded_by
  LEFT JOIN submission_files f ON f.submission_id = es.id`;

const GROUP = "GROUP BY es.id, x.id, l.id, c.id, u.id, g.id";

export async function findById(id: number) {
  const { rows } = await pool.query<Submission>(
    `${SELECT_SUBMISSIONS} WHERE es.id = $1 ${GROUP}`,
    [id],
  );
  return rows[0] ?? null;
}

export async function findMine(exerciseId: number, userId: number) {
  const { rows } = await pool.query<Submission>(
    `${SELECT_SUBMISSIONS} WHERE es.exercise_id = $1 AND es.user_id = $2
      ${GROUP} ORDER BY es.id DESC`,
    [exerciseId, userId],
  );
  return rows;
}

export async function findAllMine(userId: number) {
  const { rows } = await pool.query<Submission>(
    `${SELECT_SUBMISSIONS} WHERE es.user_id = $1 ${GROUP} ORDER BY es.id DESC`,
    [userId],
  );
  return rows;
}

export async function findByCourse(
  courseId: number,
  status?: SubmissionStatus,
) {
  const { rows } = await pool.query<Submission>(
    `${SELECT_SUBMISSIONS}
      WHERE c.id = $1 AND ($2::text IS NULL OR es.status = $2)
      ${GROUP} ORDER BY (es.status = 'pending') DESC, es.id DESC`,
    [courseId, status ?? null],
  );
  return rows;
}

export async function insert(
  exerciseId: number,
  userId: number,
  input: SubmitHomeworkInput,
) {
  const id = await withTransaction(async (client) => {
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO exercise_submissions (exercise_id, user_id, answer)
        VALUES ($1, $2, $3) RETURNING id`,
      [exerciseId, userId, input.answer ?? null],
    );
    const submissionId = rows[0]?.id;
    if (submissionId === undefined)
      throw new Error("INSERT INTO exercise_submissions returned no id");
    for (const file of input.files ?? []) {
      await client.query(
        `INSERT INTO submission_files (submission_id, file_name, file_path, mime_type, file_size)
          VALUES ($1, $2, $3, $4, $5)`,
        [
          submissionId,
          file.file_name,
          file.file_path,
          file.mime_type ?? null,
          file.file_size ?? null,
        ],
      );
    }
    return submissionId;
  });
  return findById(id);
}

export async function grade(
  id: number,
  graderId: number,
  input: GradeSubmissionInput,
) {
  const { rows } = await pool.query<{ id: number }>(
    `UPDATE exercise_submissions
      SET status = $1, score = $2, feedback = $3, graded_by = $4, graded_at = now()
      WHERE id = $5 RETURNING id`,
    [input.status, input.score ?? null, input.feedback ?? null, graderId, id],
  );
  if (!rows[0]) return null;
  return findById(id);
}
