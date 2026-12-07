-- Migration 003 (2026-12-07): lesson Q&A (Savol-javoblar).
--
-- A student asks a question about a lesson; a mentor of the course or an
-- admin answers it. Every student enrolled in the course sees the
-- questions and answers. New installs get the same table from
-- drawsql-2-course-content.sql and the trigger from
-- setup-timezone-and-triggers.sql; this file is for databases that
-- already have data.
--
-- Run it once from the repo root:
--   docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < docs/database/migrations/003-lesson-questions.sql
-- The server's setup step (server/src/scripts/setup-db.ts) also runs every
-- migration on start. It is safe to run twice (IF NOT EXISTS / OR REPLACE).

BEGIN;

CREATE TABLE IF NOT EXISTS "lesson_questions"(
    "id" SERIAL PRIMARY KEY,
    "lesson_id" INTEGER NOT NULL
        CONSTRAINT "lesson_questions_lesson_id_foreign" REFERENCES "lessons"("id") ON DELETE CASCADE,
    "user_id" INTEGER NOT NULL
        CONSTRAINT "lesson_questions_user_id_foreign" REFERENCES "users"("id") ON DELETE CASCADE,
    "question" TEXT NOT NULL,
    "answer" TEXT NULL,
    "answered_by" INTEGER NULL
        CONSTRAINT "lesson_questions_answered_by_foreign" REFERENCES "users"("id") ON DELETE SET NULL,
    "answered_at" TIMESTAMPTZ NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE TRIGGER lesson_questions_set_updated_at
    BEFORE UPDATE ON "lesson_questions"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMIT;
