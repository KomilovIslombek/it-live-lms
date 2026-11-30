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
  level: string;
  students_count: number;
  lessons_count: number;
  mentor: PublicMentor | null;
}

export interface PublicCategory {
  id: number;
  title: string;
  slug: string;
  courses_count: number;
}

const PUBLISHED = `c.status = TRUE AND cat.status = TRUE`;

export async function findCourses({ category_id, limit }: PublicCoursesQuery) {
  const filter = category_id ?? null;
  const [pageResult, countResult] = await Promise.all([
    pool.query<PublicCourse>(
      `SELECT c.id, c.title, c.description, c.price, c.banner,
          c.category_id, cat.title AS category, l.title AS level,
          (SELECT COUNT(*)::int FROM user_courses uc WHERE uc.course_id = c.id) AS students_count,
          (SELECT COUNT(*)::int FROM lessons le
             JOIN sections s ON s.id = le.section_id
             WHERE s.course_id = c.id) AS lessons_count,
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
        WHERE ${PUBLISHED} AND ($1::int IS NULL OR c.category_id = $1)
        ORDER BY students_count DESC, c.id DESC
        LIMIT $2`,
      [filter, limit],
    ),
    pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
        FROM courses c
        JOIN categories cat ON cat.id = c.category_id
        WHERE ${PUBLISHED} AND ($1::int IS NULL OR c.category_id = $1)`,
      [filter],
    ),
  ]);

  return {
    courses: pageResult.rows,
    total: countResult.rows[0]?.total ?? 0,
  };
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
