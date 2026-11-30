-- Migration 002 (2026-11-30): homework submissions and grading.
--
-- A student sends an answer (text and/or files) for an exercise; a mentor
-- or admin accepts or rejects it with a score and feedback. Each send is a
-- new row, so the history stays. New installs get the same tables from
-- drawsql-2-course-content.sql and the triggers from
-- setup-timezone-and-triggers.sql; this file is for databases that
-- already have data.
--
-- Run it once from the repo root:
--   docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < docs/database/migrations/002-exercise-submissions.sql
-- The server's setup step (server/src/scripts/setup-db.ts) also runs every
-- migration on start. It is safe to run twice (IF NOT EXISTS / OR REPLACE).

BEGIN;

CREATE TABLE IF NOT EXISTS "exercise_submissions"(
    "id" SERIAL PRIMARY KEY,
    "exercise_id" INTEGER NOT NULL
        CONSTRAINT "exercise_submissions_exercise_id_foreign" REFERENCES "exercises"("id") ON DELETE CASCADE,
    "user_id" INTEGER NOT NULL
        CONSTRAINT "exercise_submissions_user_id_foreign" REFERENCES "users"("id") ON DELETE CASCADE,
    "answer" TEXT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending'
        CONSTRAINT "exercise_submissions_status_check" CHECK("status" IN ('pending', 'accepted', 'rejected')),
    "score" INTEGER NULL
        CONSTRAINT "exercise_submissions_score_check" CHECK("score" BETWEEN 0 AND 100),
    "feedback" TEXT NULL,
    "graded_by" INTEGER NULL
        CONSTRAINT "exercise_submissions_graded_by_foreign" REFERENCES "users"("id") ON DELETE SET NULL,
    "graded_at" TIMESTAMPTZ NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "submission_files"(
    "id" SERIAL PRIMARY KEY,
    "submission_id" INTEGER NOT NULL
        CONSTRAINT "submission_files_submission_id_foreign" REFERENCES "exercise_submissions"("id") ON DELETE CASCADE,
    "file_name" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "mime_type" VARCHAR(255) NULL,
    "file_size" INTEGER NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE TRIGGER exercise_submissions_set_updated_at
    BEFORE UPDATE ON "exercise_submissions"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER submission_files_set_updated_at
    BEFORE UPDATE ON "submission_files"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMIT;
