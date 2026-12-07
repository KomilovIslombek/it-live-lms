# IT Live LMS — notes for Claude

Read this first in every session. The current status (what's done, what's
in progress, what's next) lives in PROGRESS.md, imported below. **Keep
PROGRESS.md current**: update it whenever a step starts or finishes or a
decision is made, not only at the end of a session. A fresh session must
be able to continue from these two files alone.

@PROGRESS.md

## What this project is

A full-stack learning management system (LMS), built by the user as a
portfolio project to get a job. The user is learning while building, so
**teaching mode applies** (see global CLAUDE.md): one step at a time, the
user writes the application code, and Claude explains, reviews and hands
over shell commands. The user asked to keep explanations short and avoid
overwhelming them with information.

It is planned to be deployed to a real server.

## The design (Figma)

- File: https://www.figma.com/design/F8MPgJDOxGP5LCN6KI9Kw7/IT-Live-Academy--Copy---Copy-
- File key `F8MPgJDOxGP5LCN6KI9Kw7`. Page node ids: Landing page `10:1241`,
  Admin dashboard `0:1`, Mentor dashboard `10:169`, Student dashboard
  `10:705`, Certificate `1490:21966`, Components `3:540`.
- Page metadata is huge (the admin page is ~1.3M chars). Don't read it raw:
  save it, then list only the top-level frame names with a small node script.
- The design and brand belong to IT Live Academy. Credit it in the README
  and consider renaming or using a different logo for a public deploy.
- UI text is in Uzbek. Glossary: Foydalanuvchilar = users, Mentorlar =
  mentors, Assistent = assistant, O'quvchilar = students, Kurslar =
  courses, Kurs kategoriyalari = course categories, Bo'limlar = sections,
  Darslar = lessons, Materiallar = materials, Vazifalar = assignments,
  Imtihonlar / Testlar = exams / tests, Savol-javoblar = Q&A, Uyga
  vazifalar = homework, To'lovlar = payments, Izohlar = comments,
  Natijalar = results, Sertifikat = certificate, Qo'shish = add.

## The big picture

Four apps on one backend and one database:

- **Admin** creates everything: users by role, courses → sections →
  lessons → materials/assignments/exams, payments, comments.
- **Mentor**: a smaller admin panel limited to their own courses, plus
  grading, results and questions.
- **Student**: my courses with progress, the video lesson view, materials,
  tasks, quizzes, results, Q&A.
- **Public site**: landing page, course catalog, course page, auth
  (login, registration, OTP, reset password).

Order of work: admin first, because it creates the data everyone else
needs. Work feature by feature (tables → API → screen), not the whole
backend and then the whole frontend.

## What the user already knows (as of 2026-10-24)

Node, Express, PostgreSQL basics (CRUD, JOINs, aggregate functions, sort,
GROUP BY; no indexes yet), MongoDB Atlas (reviewed), vanilla JS, React,
Vite, some Tailwind and shadcn. Docker: theory from videos only.

## Dev workflow and gotchas

- drawsql.app free plan: max 15 tables per diagram. The schema is split
  into two files in `docs/database/`; the second one carries short
  reference copies of `users` and `courses` so its foreign keys import.
  Edit those two tables only in file 1.
- PostgreSQL 18 is installed locally (`C:\Program Files\PostgreSQL\18\bin`
  is on PATH) and runs as the Windows service `postgresql-x64-18`
  (automatic start) on port 5432. So the project's Docker Postgres uses
  host port **5433**; connecting to 5432 hits the wrong database.
- WSL 2 (Ubuntu) and Docker Desktop (per-user install, WSL 2 backend) were
  installed on 2026-10-26: Docker 29.9.2, Compose v5.6.1. `docker.exe` is
  in `C:\Users\i7\AppData\Local\Programs\DockerDesktop\resources\bin`, which
  is on the _user_ PATH. Terminals opened before the install don't see it
  ("docker is not recognized"): restart the app that owns the terminal.
- The user's PowerShell had no execution policy set (Windows default:
  Restricted), so `npm` (npm.ps1) failed with "running scripts is disabled
  on this system". It's not a PATH problem. Fix (2026-10-26): the user runs
  `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`
  themselves; Claude must not change security settings. Workaround if it's
  not set: `npm.cmd`. Claude's own PowerShell runs with Bypass, so it
  doesn't see this error.
- Starting a work session: Docker Desktop must be running; the database
  container then starts by itself (`restart: unless-stopped`). Check with
  `docker compose ps`. Run the server/client dev servers only when a step
  needs them; scripts like `npm run db:seed` only need the database.
- Claude's Bash tool also has the old PATH: prefix commands with
  `export PATH="/c/Users/i7/AppData/Local/Programs/DockerDesktop/resources/bin:$PATH"`.
- `postgres:18` image: mount the data volume at `/var/lib/postgresql`, not
  `/var/lib/postgresql/data` (Postgres 18 moved its data directory).
- Schema changes: edit the main SQL files (fresh installs) AND add an
  idempotent `docs/database/migrations/NNN-*.sql` for the user's existing
  DB. Test it on a scratch DB built from `git show HEAD:docs/database/*`,
  then run it on the real DB:
  `docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < docs/database/migrations/NNN-....sql`.
  It adds, never drops, so no `down -v`. 001 (course_mentors) applied
  2026-11-24.
- Access by role: `requireRole` checks the role; `createContentRouter(guard)`
  (admin `allowAll`, mentor `mentorOwnsCourse`) and `studentEnrolled`
  check the course of the item in the URL. A new content route must get
  `guard(kind, param)` or mentors could reach other courses.
- Files in `/docker-entrypoint-initdb.d` run only when the data volume is
  empty (first start). After a schema change, `docker compose down -v`
  wipes the volume and the next `up` reloads the schema. That deletes all
  data, so warn the user before suggesting it.
- To test compose without touching the user's containers: copy what's
  needed into the scratchpad and use another project name and port
  (`docker compose -p lmstest`, host port 55433), then `down -v`.
- The scratch `initdb` cluster can be broken by a temp cleanup ("could
  not open file base/1/..." on CREATE DATABASE): delete `pgdata` and
  `initdb` it again (`-U lmstest -A trust -E UTF8`), then rebuild the demo
  DB with `setup-db`, `seed` and `seed-demo` from the scratch `server/`.
- To test SQL without touching the user's server: `initdb` a throwaway cluster in the scratchpad, start
  it on another port, run the files, stop it and delete it.
- Postgres messages on this machine are in Russian.
- Don't name a database `full`: it's a reserved word.
- The SQL files in `docs/database/` are the source of truth; drawsql is
  only for viewing (its export drops ON DELETE rules). Keep the two table
  files parseable by drawsql: no functions, triggers or settings in them.
  Those go in `setup-timezone-and-triggers.sql`, run after the tables.
- User's schema conventions: `SERIAL PRIMARY KEY` ids, INTEGER for all
  integer columns (no BIGINT), TIMESTAMPTZ with the database time zone set
  to Asia/Tashkent, and `updated_at` maintained by the `set_updated_at()`
  trigger. Any new table with `updated_at` needs its own trigger line.
- node-postgres returns NUMERIC (prices, amounts) as strings.
  So does COUNT(*): write `COUNT(*)::int`. Course `price` is kept a
  string in the API on purpose.
- PostgreSQL error codes differ by FK rule: DELETE blocked by
  `ON DELETE RESTRICT` is **23001**, not 23503 (23503 is NO ACTION, and
  an INSERT/UPDATE pointing at a missing row). Use `isStillReferenced`
  from `utils/pg-errors.ts` for deletes (found by the Postman run: 500).
- zod: never `z.coerce.boolean()` for query strings (`"false"` → true);
  use `statusQuerySchema` from `schemas/common.schema.ts`. No
  `.default()` in a create schema that `.partial()` reuses for PATCH.
- Scratch `initdb` clusters get Russian messages but psql talks WIN1252,
  so a NOTICE like «отношение уже существует» aborts the load ("has no
  equivalent in encoding WIN1252", exit 3) and file 2 silently loads
  nothing. Always `export PGCLIENTENCODING=UTF8` before psql there.
  Docker init is not affected.
- Claude's Bash tool drops backslashes from heredoc and `node -e` text
  (a double backslash in a regex arrives as a single one), and `cat > file` without
  a heredoc waits on stdin until the 2-minute timeout. Write scripts with
  the Write tool and run them with `node <file>`. Also `pg_ctl start | tail`
  never returns (postgres keeps the pipe open): run `pg_ctl` unpiped.
- Bash heredocs containing SQL `DELETE FROM` text get blocked by the
  removal safety check; write such code with Write/Edit instead.
- Stopping a scratch server: kill only its PID (find it by port), never
  `taskkill /IM node.exe`, which would kill the user's dev server too.
- node-postgres: a `Pool` without `pool.on("error", ...)` crashes the
  whole Node process when the database drops an idle connection (tested:
  restart or stop Postgres → unhandled 'error' event, code 57P01).
- `tsx` (npm run dev) never type-checks; only `tsc` does. Before saying
  server code works, run `npx tsc --noEmit` in `server/`. Type-only
  imports must use `import type` (verbatimModuleSyntax), or the app
  crashes at runtime with "does not provide an export named 'Request'".
- Server is ESM with `module: nodenext`: relative imports need the `.js`
  extension even in `.ts` files (`./db.js`).
- Env files: Node's built-in `--env-file-if-exists=.env` (works with
  `tsx watch` and `node`), no dotenv. Not `--env-file`: that one exits
  with "node: .env: not found" before any code runs, and production
  Docker has no `.env` file. Real variables already set in the
  environment win over the file. Root `.env` = Docker Compose's
  POSTGRES_* values; `server/.env` = the server's `DATABASE_URL`
  (host port 5433). Never read or print `.env` values; show keys only.
- Postman cloud (connected 2026-10-30 via the Postman MCP connector, user
  `islambek445`, id 15896440): collection **IT Live LMS API**
  (uid `15896440-6b558a03-c646-4372-95c8-e6f9edc16039`) and environment
  **IT Live LMS (local)** (uid
  `15896440-74d41d1b-2c71-4e11-99da-c270a30c3c56`, `adminPhone` /
  `adminPassword` left empty for the user) in the user's **menTalabaman**
  workspace (`c54287d8-0275-4b7b-b9e9-427f9cb68d84`), where their other
  project collections live. The repo file is the source of truth: after
  changing it, update the cloud copy with `putCollection` (same uid) so
  the two never drift. Never put the admin password into Postman; the
  user types it.
- API tests: `postman/it-live-lms.postman_collection.json` (v2.1, tests on
  every request) + `postman/local.postman_environment.json` (`baseUrl`,
  empty `adminPhone` / `adminPassword`; never commit real values). Postman
  CLI 1.73 runs it without logging in (it only warns that it can't
  publish results). To verify server changes without touching the user's
  setup: copy `server/` to the scratchpad, point it at a throwaway
  `initdb` cluster, seed it, start it on a spare port, then
  `postman collection run ... --env-var baseUrl=http://localhost:<port>
--env-var adminPhone=... --env-var adminPassword=...`. Add a request
  with tests for every new endpoint. "Me without a cookie" uses
  `protocolProfileBehavior.disableCookies`, which the CLI respects.
- pgAdmin 4 came with the local PostgreSQL 18 install
  (`C:\Program Files\PostgreSQL\18\pgAdmin 4`). To view the project's
  Docker database in it: register a server with host `localhost`, port
  **5433**, maintenance database `it_live_lms`, user `lms`, and the
  password from the root `.env` (the user types it). Port 5432 is the
  separate local Postgres.
- **No comments in the code** (user's decision, 2026-11-24): all 431 were
  removed from `server/src`. Don't add new ones; explanations go into
  `docs/how-it-works.md` (Russian). TypeScript here is 7.x (Go-based) and has
  no JS API, so for code transforms use Prettier's parser:
  `require("prettier").__debug.parse(text, { parser: "typescript" })` gives
  `ast.comments` with exact ranges.
- File uploads: multer 2.5 in `utils/upload.ts` (`uploadCourseMedia`,
  `uploadLessonVideo`, `uploadAttachments`, `uploadProfileImage`), files in
  `server/uploads/` (gitignored, served at `/uploads`, Vite proxies it).
  In content routes the guard must run BEFORE the upload middleware. Form
  fields arrive as strings: numbers/booleans use `formNumber` /
  `formBoolean` from `schemas/common.schema.ts`, never plain
  `z.number()`. Deletes collect file paths first
  (`services/stored-files.service.ts`) and remove them after the DB delete.
- Postman uploads use `postman/fixtures/` with `src: "fixtures/x"`; the CLI
  needs `--working-dir postman`, the app needs Settings → General → Working
  directory = `postman/`. The repo collection carries the cloud
  collection's `_postman_id`, so Import → Replace updates it in place;
  that is how the cloud copy is synced now (too big for `putCollection`).
- **The Postman app runs a folder's subfolders BEFORE its loose requests**
  (the CLI keeps file order). A folder must hold only subfolders or only
  requests, or a login request placed before subfolders runs last and
  everything gets 401 (happened 2026-11-24 in the app, not in the CLI).
  Admin is split into numbered subfolders `1. Login and stats` … `7. Cleanup`.
- The user once linked the Postman workspace (Local View, "Open folder")
  to `postman/fixtures`; Claude disconnected it (workspace menu → Disconnect)
  and deleted the empty scaffolding Postman wrote there. "Working directory"
  (Settings → General) is a different thing: it is set to the repo's
  `postman/` folder for the upload files.
- Prettier runs from the repo root (`npm run format`, `format:check`).
  Run it on any file Claude writes before handing it over.
- Server errors: use `logError(context, err)` from `src/utils/logger.ts`
  instead of `console.error` for anything that should be kept (it prints
  and appends to `server/logs/error.log`, gitignored). Never pass request
  bodies or passwords to it. To see what went wrong in the user's server,
  read that file.
- `docs/how-it-works.md` is the user's Russian exam cheat sheet (stack,
  request flow, login, errors, Docker, pgAdmin, Postman). Update it when
  a new module changes the picture (e.g. `requireRole`, the admin
  routes).
- Postman cloud updates: `putCollection` needs an `id` on every top-level
  item; pass the existing item ids (bare UUID, without the `15896440-`
  owner prefix) to keep them, and items left out are deleted.
- Running `seed-demo` (or any seed) from the repo's `server/` writes into
  the user's real `server/uploads/`, even when `DATABASE_URL` points at a
  scratch DB. Test seeds from a scratchpad copy of `server/` or in Docker.
- Production image: `server/start.sh` prepares the DB itself (schema,
  admin, demo data), so test it on an EMPTY `postgres:18` container on a
  throwaway network/volume (`lmstest-*`), then remove them and the image;
  leave the user's `it-live-lms-db` and `it-live-lms_db-data` alone.
  Docker Desktop may need starting first (`Docker Desktop.exe` in
  `C:\Users\i7\AppData\Local\Programs\DockerDesktop`).
- curl over plain http still sends the `Secure` login cookie to
  `localhost`, so production-mode checks with `-c`/`-b` work locally.
- Render auto-deploy (fixed 2026-11-30). The service was created from the
  public repo URL, so GitHub never told Render about pushes. Installing the
  Render GitHub App (github.com/settings/installations, only `it-live-lms`)
  was NOT enough on its own: Render must also have GitHub as its Git
  provider. Done by Claude in Chrome: service Settings → Build → Source →
  Edit → Git Provider → GitHub (OAuth popup) → pick
  `KomilovIslombek/it-live-lms` → branch `main`, Docker → Deploy. If a
  push ever shows no deploy again, check that link first, and meanwhile use
  the Render MCP `trigger_deploy` on `srv-dc4nd6ajnfac73eoqgug`.
  `401` on `/api/v1/student/...` proves nothing: `requireAuth` answers
  401 even for routes that don't exist.
