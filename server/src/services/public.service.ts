import pool from "../db.js";
import type {
  PublicCoursesQuery,
  PublicMentorsQuery,
} from "../schemas/public.schema.js";

export interface PublicMentor {
  id: number;
  full_name: string;
  job: string | null;
  profile_img: string | null;
}

export interface PublicCourse {
  id: number;
  title: string;
  description: string;
  price: string;
  banner: string;
  category_id: number;
  category: string;
  level_id: number;
  level: string;
  students_count: number;
  lessons_count: number;
  mentor: PublicMentor | null;
}

export interface PublicCourseDetails extends Omit<PublicCourse, "mentor"> {
  intro_video: string | null;
  created_at: Date;
  mentors: PublicMentor[];
  sections: {
    id: number;
    title: string;
    lessons: { id: number; title: string }[];
  }[];
}

export interface PublicLevel {
  id: number;
  title: string;
  courses_count: number;
}

export interface PublicStats {
  courses: number;
  categories: number;
  mentors: number;
  students: number;
  lessons: number;
}

export interface PublicCategory {
  id: number;
  title: string;
  slug: string;
  courses_count: number;
}

const PUBLISHED = `c.status = TRUE AND cat.status = TRUE AND l.status = TRUE`;

const STUDENTS_COUNT = `(SELECT COUNT(*)::int FROM user_courses uc WHERE uc.course_id = c.id)`;

const LESSONS_COUNT = `(SELECT COUNT(*)::int FROM lessons le
    JOIN sections s ON s.id = le.section_id
    WHERE s.course_id = c.id)`;

const FILTERS = `${PUBLISHED}
    AND ($1::int IS NULL OR c.category_id = $1)
    AND ($2::int IS NULL OR c.level_id = $2)
    AND ($3::text IS NULL OR c.title ILIKE '%' || $3 || '%' OR cat.title ILIKE '%' || $3 || '%')`;

function likePattern(search: string | undefined) {
  if (!search) return null;
  return search.replace(/[\\%_]/g, "\\$&");
}

export async function findCourses({
  category_id,
  level_id,
  search,
  page,
  limit,
}: PublicCoursesQuery) {
  const filters = [category_id ?? null, level_id ?? null, likePattern(search)];
  const [pageResult, countResult] = await Promise.all([
    pool.query<PublicCourse>(
      `SELECT c.id, c.title, c.description, c.price, c.banner,
          c.category_id, cat.title AS category, c.level_id, l.title AS level,
          ${STUDENTS_COUNT} AS students_count,
          ${LESSONS_COUNT} AS lessons_count,
          (SELECT json_build_object(
              'id', u.id, 'full_name', u.full_name,
              'job', u.job, 'profile_img', u.profile_img)
             FROM course_mentors cm
             JOIN users u ON u.id = cm.user_id
             WHERE cm.course_id = c.id AND u.status = TRUE
             ORDER BY cm.id
             LIMIT 1) AS mentor
        FROM courses c
        JOIN categories cat ON cat.id = c.category_id
        JOIN levels l ON l.id = c.level_id
        WHERE ${FILTERS}
        ORDER BY students_count DESC, c.id DESC
        LIMIT $4 OFFSET $5`,
      [...filters, limit, (page - 1) * limit],
    ),
    pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
        FROM courses c
        JOIN categories cat ON cat.id = c.category_id
        JOIN levels l ON l.id = c.level_id
        WHERE ${FILTERS}`,
      filters,
    ),
  ]);

  return {
    courses: pageResult.rows,
    total: countResult.rows[0]?.total ?? 0,
  };
}

export async function findCourseById(id: number) {
  const { rows } = await pool.query<PublicCourseDetails>(
    `SELECT c.id, c.title, c.description, c.price, c.banner, c.intro_video,
        c.category_id, cat.title AS category, c.level_id, l.title AS level,
        c.created_at,
        ${STUDENTS_COUNT} AS students_count,
        ${LESSONS_COUNT} AS lessons_count,
        COALESCE((SELECT json_agg(json_build_object(
            'id', u.id, 'full_name', u.full_name,
            'job', u.job, 'profile_img', u.profile_img) ORDER BY cm.id)
           FROM course_mentors cm
           JOIN users u ON u.id = cm.user_id
           WHERE cm.course_id = c.id AND u.status = TRUE), '[]') AS mentors,
        COALESCE((SELECT json_agg(json_build_object(
            'id', s.id, 'title', s.title,
            'lessons', COALESCE((SELECT json_agg(json_build_object(
                'id', le.id, 'title', le.title) ORDER BY le.position, le.id)
               FROM lessons le WHERE le.section_id = s.id), '[]'))
             ORDER BY s.position, s.id)
           FROM sections s WHERE s.course_id = c.id), '[]') AS sections
      FROM courses c
      JOIN categories cat ON cat.id = c.category_id
      JOIN levels l ON l.id = c.level_id
      WHERE c.id = $1 AND ${PUBLISHED}`,
    [id],
  );
  return rows[0] ?? null;
}

export async function findLevels() {
  const { rows } = await pool.query<PublicLevel>(
    `SELECT l.id, l.title, COUNT(c.id)::int AS courses_count
      FROM levels l
      JOIN courses c ON c.level_id = l.id AND c.status = TRUE
      JOIN categories cat ON cat.id = c.category_id AND cat.status = TRUE
      WHERE l.status = TRUE
      GROUP BY l.id
      ORDER BY l.id`,
  );
  return rows;
}

export async function findStats() {
  const { rows } = await pool.query<PublicStats>(
    `SELECT
        (SELECT COUNT(*)::int FROM courses c
           JOIN categories cat ON cat.id = c.category_id
           JOIN levels l ON l.id = c.level_id
           WHERE ${PUBLISHED}) AS courses,
        (SELECT COUNT(DISTINCT c.category_id)::int FROM courses c
           JOIN categories cat ON cat.id = c.category_id
           JOIN levels l ON l.id = c.level_id
           WHERE ${PUBLISHED}) AS categories,
        (SELECT COUNT(*)::int FROM users u JOIN roles r ON r.id = u.role_id
           WHERE r.title = 'mentor' AND u.status = TRUE) AS mentors,
        (SELECT COUNT(*)::int FROM users u JOIN roles r ON r.id = u.role_id
           WHERE r.title = 'student' AND u.status = TRUE) AS students,
        (SELECT COUNT(*)::int FROM lessons le
           JOIN sections s ON s.id = le.section_id
           JOIN courses c ON c.id = s.course_id
           JOIN categories cat ON cat.id = c.category_id
           JOIN levels l ON l.id = c.level_id
           WHERE ${PUBLISHED}) AS lessons`,
  );
  return rows[0];
}

export async function findCategories() {
  const { rows } = await pool.query<PublicCategory>(
    `SELECT cat.id, cat.title, cat.slug, COUNT(c.id)::int AS courses_count
      FROM categories cat
      JOIN courses c ON c.category_id = cat.id AND c.status = TRUE
      WHERE cat.status = TRUE
      GROUP BY cat.id
      ORDER BY courses_count DESC, cat.title`,
  );
  return rows;
}

export async function findMentors({ limit }: PublicMentorsQuery) {
  const { rows } = await pool.query<PublicMentor>(
    `SELECT u.id, u.full_name, u.job, u.profile_img
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE r.title = 'mentor' AND u.status = TRUE
      ORDER BY u.id
      LIMIT $1`,
    [limit],
  );
  return rows;
}
