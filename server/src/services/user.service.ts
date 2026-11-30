import pool from "../db.js";
import bcrypt from "bcryptjs";
import { buildSet } from "../utils/sql.js";
import type {
  CreateUserInput,
  ListUsersQuery,
  UpdateUserInput,
} from "../schemas/user.schema.js";

interface UserWithPassword {
  id: number;
  phone: string;
  full_name: string;
  status: boolean;
  role: string;
  profile_img: string | null;
  password_hash: string;
}

export async function findUserByPhone(phone: string) {
  const { rows } = await pool.query<UserWithPassword>(
    `SELECT u.id, u.phone, u.full_name, u.status, 
        r.title AS role, u.profile_img, u.password_hash 
        FROM users u 
        JOIN roles r on r.id = u.role_id WHERE u.phone = $1`,
    [phone],
  );
  return rows[0] ?? null;
}

interface UserWithoutPassword {
  id: number;
  phone: string;
  full_name: string;
  status: boolean;
  role: string;
  profile_img: string | null;
}

export async function findUserById(id: number) {
  const { rows } = await pool.query<UserWithoutPassword>(
    `SELECT u.id, u.phone, u.full_name, u.status, 
        r.title AS role, u.profile_img 
        FROM users u 
        JOIN roles r on r.id = u.role_id WHERE u.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

interface UserListItem {
  id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
  status: boolean;
  role: string;
  profile_img: string | null;
  job: string | null;
  courses_count: number;
  created_at: Date;
}

export type UserFilter = Pick<ListUsersQuery, "role" | "search" | "status">;

const coursesCount = `CASE WHEN r.title = 'mentor'
    THEN (SELECT COUNT(*)::int FROM course_mentors cm WHERE cm.user_id = u.id)
    ELSE (SELECT COUNT(*)::int FROM user_courses uc WHERE uc.user_id = u.id)
  END`;

function filterUsers({ role, search, status }: UserFilter) {
  const params: (string | number | boolean)[] = [];
  const conditions: string[] = [];

  if (role) {
    params.push(role);
    conditions.push(`r.title = $${params.length}`);
  }

  if (search) {
    params.push(`%${search}%`);
    const n = params.length;
    conditions.push(
      `(u.full_name ILIKE $${n} OR u.phone ILIKE $${n} OR u.email ILIKE $${n})`,
    );
  }

  if (status !== undefined) {
    params.push(status);
    conditions.push(`u.status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  return {
    from: `FROM users u JOIN roles r ON r.id = u.role_id ${where}`,
    params,
  };
}

export async function listUsers({ page, limit, ...filter }: ListUsersQuery) {
  const offset = (page - 1) * limit;
  const { from, params } = filterUsers(filter);

  const [pageResult, countResult] = await Promise.all([
    pool.query<UserListItem>(
      `SELECT u.id, u.full_name, u.phone, u.email, u.status,
          r.title AS role, u.profile_img, u.job,
          ${coursesCount} AS courses_count, u.created_at
        ${from}
        ORDER BY u.id DESC
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    ),
    pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total ${from}`,
      params,
    ),
  ]);

  return {
    users: pageResult.rows,
    total: countResult.rows[0]?.total ?? 0,
  };
}

export interface ExportedUser {
  id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: string;
  status: boolean;
  job: string | null;
  experience: number | null;
  courses_count: number;
  created_at: string;
}

export const EXPORT_LIMIT = 10000;

export async function listUsersForExport(filter: UserFilter) {
  const { from, params } = filterUsers(filter);
  const { rows } = await pool.query<ExportedUser>(
    `SELECT u.id, u.full_name, u.phone, u.email, r.title AS role, u.status,
        u.job, u.experience, ${coursesCount} AS courses_count,
        to_char(u.created_at, 'YYYY-MM-DD HH24:MI') AS created_at
      ${from}
      ORDER BY u.id
      LIMIT ${EXPORT_LIMIT}`,
    params,
  );
  return rows;
}

export interface UserDetails {
  id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
  status: boolean;
  role: string;
  profile_img: string | null;
  job: string | null;
  experience: number | null;
  website: string | null;
  info: string | null;
  facebook: string | null;
  telegram: string | null;
  linkedin: string | null;
  instagram: string | null;
  github: string | null;
  courses_count: number;
  created_at: Date;
  updated_at: Date;
}

export async function findUserDetailsById(id: number) {
  const { rows } = await pool.query<UserDetails>(
    `SELECT u.id, u.full_name, u.phone, u.email, u.status, r.title AS role,
        u.profile_img, u.job, u.experience, u.website, u.info,
        u.facebook, u.telegram, u.linkedin, u.instagram, u.github,
        ${coursesCount} AS courses_count,
        u.created_at, u.updated_at
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

const BCRYPT_COST = 12;

export async function createUser(input: CreateUserInput) {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO users (role_id, full_name, phone, email, password_hash, status,
        profile_img, job, experience, website, info,
        facebook, telegram, linkedin, instagram, github)
      SELECT r.id, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
      FROM roles r WHERE r.title = $16
      RETURNING id`,
    [
      input.full_name,
      input.phone,
      input.email ?? null,
      passwordHash,
      input.status ?? true,
      input.profile_img ?? null,
      input.job ?? null,
      input.experience ?? null,
      input.website ?? null,
      input.info ?? null,
      input.facebook ?? null,
      input.telegram ?? null,
      input.linkedin ?? null,
      input.instagram ?? null,
      input.github ?? null,
      input.role,
    ],
  );
  const id = rows[0]?.id;
  if (id === undefined) throw new Error(`Role "${input.role}" not found`);
  return findUserDetailsById(id);
}

export async function updateUser(id: number, changes: UpdateUserInput) {
  const { password, role, ...columns } = changes;
  const set: Record<string, unknown> = { ...columns };

  if (password !== undefined) {
    set.password_hash = await bcrypt.hash(password, BCRYPT_COST);
  }
  if (role !== undefined) {
    const { rows } = await pool.query<{ id: number }>(
      "SELECT id FROM roles WHERE title = $1",
      [role],
    );
    if (!rows[0]) throw new Error(`Role "${role}" not found`);
    set.role_id = rows[0].id;
  }

  const { set: setSql, values } = buildSet(set);
  const { rows } = await pool.query<{ id: number }>(
    `UPDATE users SET ${setSql} WHERE id = $${values.length + 1} RETURNING id`,
    [...values, id],
  );
  if (!rows[0]) return null;
  return findUserDetailsById(id);
}

export async function deleteUser(id: number) {
  const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1", [
    id,
  ]);
  return rowCount === 1;
}

export async function findPasswordHash(id: number) {
  const { rows } = await pool.query<{ password_hash: string }>(
    "SELECT password_hash FROM users WHERE id = $1",
    [id],
  );
  return rows[0]?.password_hash ?? null;
}

export function passwordMatches(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
