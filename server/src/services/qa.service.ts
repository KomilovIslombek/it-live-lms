import pool from "../db.js";

export type QuestionStatus = "answered" | "unanswered";

export interface LessonQuestion {
  id: number;
  lesson_id: number;
  lesson: string;
  course_id: number;
  course: string;
  user_id: number;
  student: string;
  student_img: string | null;
  question: string;
  answer: string | null;
  answered_by: number | null;
  answerer: string | null;
  answerer_img: string | null;
  answered_at: Date | null;
  created_at: Date;
}

const SELECT_QUESTIONS = `
  SELECT q.id, q.lesson_id, l.title AS lesson, c.id AS course_id,
    c.title AS course, q.user_id, u.full_name AS student,
    u.profile_img AS student_img, q.question, q.answer, q.answered_by,
    a.full_name AS answerer, a.profile_img AS answerer_img, q.answered_at,
    q.created_at
  FROM lesson_questions q
  JOIN lessons l ON l.id = q.lesson_id
  JOIN sections s ON s.id = l.section_id
  JOIN courses c ON c.id = s.course_id
  JOIN users u ON u.id = q.user_id
  LEFT JOIN users a ON a.id = q.answered_by`;

export async function findById(id: number) {
  const { rows } = await pool.query<LessonQuestion>(
    `${SELECT_QUESTIONS} WHERE q.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function findByLesson(lessonId: number) {
  const { rows } = await pool.query<LessonQuestion>(
    `${SELECT_QUESTIONS} WHERE q.lesson_id = $1 ORDER BY q.id DESC`,
    [lessonId],
  );
  return rows;
}

export async function findByCourse(courseId: number, status?: QuestionStatus) {
  const { rows } = await pool.query<LessonQuestion>(
    `${SELECT_QUESTIONS}
      WHERE c.id = $1
        AND ($2::text IS NULL
          OR ($2 = 'answered') = (q.answer IS NOT NULL))
      ORDER BY (q.answer IS NULL) DESC, q.id DESC`,
    [courseId, status ?? null],
  );
  return rows;
}

export async function insert(
  lessonId: number,
  userId: number,
  question: string,
) {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO lesson_questions (lesson_id, user_id, question)
      VALUES ($1, $2, $3) RETURNING id`,
    [lessonId, userId, question],
  );
  const id = rows[0]?.id;
  if (id === undefined)
    throw new Error("INSERT INTO lesson_questions returned no id");
  return findById(id);
}

export async function answer(id: number, userId: number, text: string) {
  const { rows } = await pool.query<{ id: number }>(
    `UPDATE lesson_questions
      SET answer = $1, answered_by = $2, answered_at = now()
      WHERE id = $3 RETURNING id`,
    [text, userId, id],
  );
  if (!rows[0]) return null;
  return findById(id);
}

export async function remove(id: number) {
  const { rowCount } = await pool.query(
    "DELETE FROM lesson_questions WHERE id = $1",
    [id],
  );
  return rowCount === 1;
}
