# IT Live LMS

A learning management system for an online IT school. Admins build
courses (sections → lessons → materials, assignments and exams), mentors
teach and grade, and students learn and track their progress.

> **Status: working MVP.** The API for all three roles is done and covered
> by Postman tests, and the React app has the login, the admin dashboard
> (stats, users, courses, categories and levels), the mentor's courses and
> the student's courses with progress. See [What's built](#whats-built).

**Live demo:** https://it-live-lms-5csu.onrender.com (Render free plan:
the first visit after a quiet spell takes about a minute to wake up).

![IT Live LMS: landing page and admin dashboard](docs/showcase/cover-1600x1200.png)

**Walkthrough (39 s):** [docs/showcase/walkthrough.mp4](docs/showcase/walkthrough.mp4) shows an
admin opening a course, its sections, a lesson with its tasks and the exam
questions, then a student opening the lesson, the graded homework and
taking the exam.

## Tech stack and engineering

**TypeScript end to end**: one language for the API, the React app and the
scripts. The API compiles with `strict` and `noUncheckedIndexedAccess`;
the client build runs `tsc` before Vite, so a type error fails the build.

| Area           | What is used and how                                                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API            | Node.js 24, Express 5, layered as routes → controllers → zod schemas → services (SQL)                                                                                                                                 |
| Database       | PostgreSQL 18, 22 tables, hand-written parameterized SQL with `pg` (no ORM), transactions, `updated_at` triggers, idempotent migrations, Asia/Tashkent time zone                                                      |
| Auth and roles | Phone + password, bcrypt (cost 12), JWT in an httpOnly `SameSite=Lax` cookie, `requireRole` per panel, and course-level guards so a mentor only reaches their own courses and a student only enrolled, published ones |
| Validation     | zod on every request body and query on the server, and matching zod schemas in the React forms; server field errors (400/409) show under the right input                                                              |
| Files          | multer form-data uploads (banners, videos, materials, avatars) with extension and MIME checks, size limits, and clean-up of files from failed requests and deleted records                                            |
| Exams          | scored on the server: students never receive the correct answers, so a score can't be faked from the browser                                                                                                          |
| Frontend       | React 19, Vite 8, React Router, TanStack Query (cache, refetch after changes), react-hook-form, Tailwind CSS 4, shadcn/ui (Radix); every list has loading, empty and error states                                     |
| Testing        | Postman collection with tests on every request: **186 requests, 345 assertions, 0 failed**, run with the Postman CLI against a throwaway database; the suite cleans up after itself                                   |
| Delivery       | multi-stage Dockerfile (runs as a non-root user), a Render Blueprint (`render.yaml`) for the service and database, and a start script that creates the schema, the admin and the demo data on an empty database       |
| Docs           | this README, `docs/how-it-works.md` (design decisions, in Russian), `PROGRESS.md` (roadmap and decision log), commit messages that say why                                                                            |

## Roles

| Role      | What they do                                                        |
| --------- | ------------------------------------------------------------------- |
| Admin     | Manages users, courses and their content, payments and comments     |
| Mentor    | Manages their own courses, grades assignments and exams             |
| Assistant | Helps mentors with their courses                                    |
| Student   | Takes enrolled courses, watches lessons, does assignments and exams |

## Tech stack

- **Language:** TypeScript (server and client)
- **Database:** PostgreSQL 18, run with Docker Compose
- **Backend:** Node.js 24, Express 5
- **Frontend:** React 19, Vite 8, React Router, TanStack Query,
  react-hook-form + zod, Tailwind CSS 4, shadcn/ui (Radix), lucide icons
- **Tooling:** ESLint, Prettier, concurrently
- **Planned:** deployment to a Linux server

## Project structure

```
client/                  React app (Vite). Calls the API through /api
  src/router.tsx         pages and which role may open them
  src/lib/api.ts         fetch wrapper: JSON or form-data in, ApiError out
  src/features/auth/     login page, who-am-I, role guard
  src/features/admin/    dashboard, users, courses, categories and levels
  src/features/mentor/   the mentor's courses
  src/features/student/  the student's courses, lessons, progress
  src/components/        app shell (sidebar), loading/empty/error states
  src/components/ui/     shadcn/ui components (generated)
server/                  Express API
  demo/banners/          banner images used by the demo-data seed
  src/app.ts             middleware and routes
  src/routes/            URL → controller
  src/controllers/       read the request, send the response
  src/services/          SQL queries
  src/schemas/           request validation (zod)
  src/middleware/        auth check, JSON errors
  src/utils/             JWT, error logger, file uploads (multer), SQL helpers
  src/scripts/seed.ts    roles and the first admin
  src/scripts/seed-demo.ts  demo courses, users, lessons and progress
  logs/error.log         server errors (created on the first error, not in git)
  uploads/               uploaded files, served at /uploads (not in git)
docs/database/           database schema (source of truth)
docs/how-it-works.md     how the project works, in Russian
docs/showcase/           screenshots, cover banner, walkthrough video, portfolio texts
docs/figma/              the Figma frames used as reference
postman/                 Postman collection, environment, fixtures/ (test files)
docker-compose.yml       PostgreSQL for local development
```

## Getting started

Requirements: Node.js 24+, Docker Desktop.

```bash
# 1. Database: copy .env.example to .env, fill in the values, then
docker compose up -d

# 2. Install (once): root, server and client
npm install
npm install --prefix server
npm install --prefix client

# 3. API settings: copy server/.env.example to server/.env and fill it in,
#    then create the roles and the first admin
npm --prefix server run db:seed

# 4. API (http://localhost:4000) and client (http://localhost:5173) together
npm run dev
```

Open http://localhost:5173 and sign in with `SEED_ADMIN_PHONE` /
`SEED_ADMIN_PASSWORD` from `server/.env`. `npm run dev:server` and
`npm run dev:client` start one side only.

In development, Vite forwards every request starting with `/api` (and the
uploaded files under `/uploads`) to the Express server, so the browser
only talks to one address and the login cookie just works. To point the
client at an API on another port: `API_PROXY_TARGET=http://localhost:4100
npm run dev:client`.

### Demo data (optional)

To fill an empty database with realistic content (6 courses with
banners, 2 mentors, an assistant, 6 students, sections, lessons,
enrollments and some progress), set `SEED_DEMO_PASSWORD` in
`server/.env` and run:

```bash
npm --prefix server run db:seed-demo
```

It runs in one transaction and does nothing if the demo users already
exist. The demo accounts all use `SEED_DEMO_PASSWORD`; their phones
(`+998 00 …`, not a real operator code) are printed at the end, for
example mentor `+998000000201` and student `+998000000401`.

## Production build

```bash
npm run build                    # client → client/dist, server → server/dist
NODE_ENV=production npm start    # one Node process on PORT
```

With `NODE_ENV=production` Express also serves `client/dist` and sends
`index.html` for page URLs such as `/admin/users`, so the site, the API
and `/uploads` share one address and the login cookie needs no CORS. The
`Dockerfile` builds the same thing into one image (Node 24 Alpine, runs
as the `node` user):

```bash
docker build -t it-live-lms .
docker run -p 4000:4000 --env-file server/.env -e NODE_ENV=production   -v lms-uploads:/app/server/uploads it-live-lms
```

On start the container runs `server/start.sh`: it creates the schema
from `docs/database/` if the database is empty (`setup-db.ts`), then the
roles and admin (`SEED_ADMIN_*`), then the demo data when
`SEED_DEMO_PASSWORD` is set, and then the server. Each step is skipped
when its data is already there, so restarts are safe. `DATABASE_URL`
must point at a database the container can reach. Uploads live on disk,
so keep `/app/server/uploads` on a volume; the demo banners are part of
the image (`/uploads/demo/`).

## Deploy on Render (free)

`render.yaml` is a [Render Blueprint](https://render.com/docs/blueprint-spec):
a free web service built from the `Dockerfile` and a free PostgreSQL
database, with `DATABASE_URL` wired between them and `JWT_SECRET`
generated. In Render: **New → Blueprint**, pick this repository, then
fill in `SEED_ADMIN_PHONE`, `SEED_ADMIN_PASSWORD` and (for the demo)
`SEED_DEMO_PASSWORD`. The first start creates everything by itself.

Limits of the free plan: the service sleeps when idle and the first
request after that takes about a minute; files uploaded through the app
are lost when the service restarts (the demo banners are not, they are
in the image); the free database has an expiry date (see
[Render's free tier](https://render.com/docs/free)). The planned VPS
removes all three.

## Screenshots

| Landing page (desktop)                                 | Landing page (mobile)                                      |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| ![Landing](docs/showcase/00-landing.png)               | ![Landing on a phone](docs/showcase/00-landing-mobile.png) |
| **Admin: dashboard**                                   | **Admin: course sections**                                 |
| ![Dashboard](docs/showcase/02-admin-dashboard.png)     | ![Course sections](docs/showcase/05-course-sections.png)   |
| **Admin: lesson materials, tasks, exams**              | **Admin: users**                                           |
| ![Lesson editor](docs/showcase/06-lesson-editor.png)   | ![Users](docs/showcase/03-admin-users.png)                 |
| **Student: lesson with homework**                      | **Mentor: homework review**                                |
| ![Student lesson](docs/showcase/07-student-lesson.png) | ![Mentor homework](docs/showcase/08-mentor-homework.png)   |

The data in the screenshots was created through the app's own API on a
local test database.

## The client

| Page                                                                      | Role               | What it does                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                       | logged out         | Public landing page from the Figma: hero with a 3D scene, popular courses with category filters, join cards, the online-study band with a dotted world map, mentors, footer. Logged-in users go to their panel instead                      |
| `/login`                                                                  | everyone           | Phone + password, field errors, wrong-password and server-down messages                                                                                                                                                                     |
| `/admin`                                                                  | admin              | Five count cards as in the Figma (administrators, mentors, assistants, students, courses), newest users and courses                                                                                                                         |
| `/admin/users`                                                            | admin              | All users: search (name, phone or email), role and status filters, pagination; add, edit, activate/deactivate, delete; **Export to Excel** with the same filters                                                                            |
| `/admin/mentors`, `/admin/admins`, `/admin/assistants`, `/admin/students` | admin              | The Figma's page per role (sidebar group Foydalanuvchilar): the same table for one role, with job and course counts for mentors and students, add with the role preset, Excel export of that role                                           |
| `/admin/users/:id`                                                        | admin              | A user's profile: photo, contacts, job, experience, about, social links, course count; edit (all fields, new password, photo upload), activate/deactivate, delete                                                                           |
| `/admin/courses`                                                          | admin              | Course cards with search, category and level filters, pagination; create and edit with a banner upload (form-data); delete with confirmation                                                                                                |
| `/admin/catalog`                                                          | admin              | Add and delete categories and levels (a course needs both)                                                                                                                                                                                  |
| `/admin/courses/:id`, `/mentor/courses/:id`                               | admin, mentor      | Tabs: sections (add, edit, order, delete), students with progress (admin enrolls and unenrolls), mentors (admin links and unlinks), homework to review, Q&A, exam results                                                                   |
| `…/sections/:id`                                                          | admin, mentor      | Lessons of a section with video upload                                                                                                                                                                                                      |
| `…/lessons/:id`                                                           | admin, mentor      | The lesson video and the Figma tabs Materiallar / Vazifalar / Imtihonlar: materials and tasks with files, exams with a questions editor (four answers, the correct one marked)                                                              |
| `/mentor`                                                                 | mentor             | My courses with section, lesson and student counts; each opens the course page above                                                                                                                                                        |
| `/student`                                                                | student            | My courses with progress bars                                                                                                                                                                                                               |
| `/student/courses/:id`                                                    | student            | Sections and lessons; mark a lesson as done or undo it, progress updates                                                                                                                                                                    |
| `/student/lessons/:id`                                                    | student            | Video, materials to download, tasks with homework upload (text and files, history, status, score and mentor feedback), exams, Savol-javoblar (ask the mentor; every student of the course sees the answers); the course lessons on the side |
| `/student/exams/:id`                                                      | student            | Answer the questions, finish, see the score the server counted; try again                                                                                                                                                                   |
| `/admin/profile`, `/mentor/profile`, `/student/profile`                   | everyone signed in | My profile (menu at the top right): edit my name, email, photo, job, about and links; change my password (current one required)                                                                                                             |

- **Language.** The interface follows the Figma in Uzbek (Latin), with an
  English switch in the top bar (`src/lib/i18n.ts`, dictionary in
  `src/lib/i18n-uz.ts`, kept in `localStorage`).
- **Landing page** (`src/features/landing/`). Course and mentor cards come
  from the public API below, never from hard-coded data; there is no
  reviews table, so the Figma testimonials section is left out. Motion:
  [GSAP](https://gsap.com/docs/v3/) +
  [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) through
  [`useGSAP`](https://gsap.com/resources/React), and one 3D scene with
  [react-three-fiber](https://r3f.docs.pmnd.rs/) in its own lazy chunk (the
  page shows a CSS copy of it first). With `prefers-reduced-motion` there
  is no 3D and no scroll animation. Light and dark theme, Uzbek and English.
- **Public pages** (same header, footer and themes as the landing): `/courses`
  is the catalog (search, level select, category chips, "load more"; the
  filters live in the URL, so a filtered list can be shared), `/courses/:id`
  is the course page from the Figma (blue band, sticky price card, mentors,
  the curriculum with lesson titles, an intro video when the course has one,
  more courses of the same category), and `/about` has the platform's real
  numbers from `/public/stats`, what each role does, and the mentors. The
  Figma's sign-up, payment and comment modals, photo gallery and
  certificates are left out: there is no backend or real content for them,
  so the course button goes to the sign-in page. Figma frames:
  `design/figma/`.
- **Who may open what.** `RequireRole` asks `GET /auth/me` who is logged in.
  Logged out → `/login` (and back to the page after signing in); wrong
  role → that role's own home. The server still checks every request;
  the guard only decides what to show.
- **Session expiry.** Any API answer with 401 clears the cached user, so the
  app goes back to the login page by itself.
- **Server state** lives in TanStack Query (cache, loading and error
  states, refetch after a change); forms use react-hook-form with zod
  schemas that mirror the server's, and the server's own 400/409 field
  errors are shown under the matching field.
- Every list has a loading skeleton, an empty state and an error state
  with "Try again".

## API

| Method | Path                  | Auth   | Description                                                                   |
| ------ | --------------------- | ------ | ----------------------------------------------------------------------------- |
| GET    | `/api/health`         | -      | Server and database status (200, or 503 if the DB is down)                    |
| POST   | `/api/v1/auth/login`  | -      | Phone (`+998` + 9 digits) + password; sets an httpOnly `token` cookie (1 day) |
| GET    | `/api/v1/auth/me`     | cookie | The logged-in user                                                            |
| POST   | `/api/v1/auth/logout` | -      | Deletes the `token` cookie (204)                                              |

My profile, for every role, under `/api/v1/profile` (cookie needed):

| Method | Path        | Description                                                                                                                                                                       |
| ------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/`         | My full profile (`courses_count`: courses taught for mentors, enrolled for students)                                                                                              |
| PATCH  | `/`         | form-data or JSON: `full_name`, `email`, `job`, `experience`, `info`, social links, a `profile_img` file. Phone, role and status are not accepted here. Empty text clears a field |
| PATCH  | `/password` | `{ current_password, new_password }` (8+). 400 with `details.current_password` when the current one is wrong; 204                                                                 |

Public routes for the landing, catalog, course and about pages, under `/api/v1/public`. No cookie
needed, read-only, `Cache-Control: public, max-age=60`.

| Method | Path           | Description                                                                                                                                                                                                                                                                                         |
| ------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/courses`     | `?category_id=&level_id=&search=&page=1&limit=8` (1–24). Published courses (course, category and level active), most students first: price, banner, category, level, lesson and student counts, first mentor. `search` matches the title or the category; returns `{ courses, total, page, limit }` |
| GET    | `/courses/:id` | One published course: description, banner, intro video, price, level, category, all its mentors, sections with lesson titles (no lesson videos or materials). 404 if missing or switched off, 400 for a bad id                                                                                      |
| GET    | `/levels`      | Active levels that have a published course, with `courses_count` (the catalog filter)                                                                                                                                                                                                               |
| GET    | `/stats`       | Counts for the about page: published courses, their categories and lessons, active mentors and students                                                                                                                                                                                             |
| GET    | `/categories`  | Active categories that have a published course, with `courses_count` (the filter chips)                                                                                                                                                                                                             |
| GET    | `/mentors`     | `?limit=12`. Active mentors: `id`, `full_name`, `job`, `profile_img` only, never phone or email                                                                                                                                                                                                     |

Admin routes, all under `/api/v1/admin`. They need the cookie of a user
with the `admin` role: 401 without a cookie, 403 for other roles.

**Dashboard and users**

| Method | Path            | Description                                                                                                                                                                          |
| ------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/stats`        | Counts for the dashboard cards: users (total, active, per role), courses, categories, enrollments, payments and revenue                                                              |
| GET    | `/users`        | `?role=student&search=&status=true&page=1&limit=10` (search by name, phone or email), returns `{ users, page, limit, total }`; each row has `profile_img`, `job` and `courses_count` |
| GET    | `/users/export` | Same filters, no paging, plus `lang=uz\|en` for the headers. An `.xlsx` file (`users-<role>-<date>.xlsx`), up to 10,000 rows                                                         |
| GET    | `/users/:id`    | Full profile (mentor fields, `courses_count`), never the password hash                                                                                                               |
| POST   | `/users`        | `full_name`, `phone`, `password` (8+), `role`, optional `email`, `status`, mentor fields and a `profile_img` file. 201; 409 if the phone or email is taken                           |
| PATCH  | `/users/:id`    | Any of the same fields; a new password is hashed. `{ "status": false }` deactivates. An admin can't deactivate or demote themselves                                                  |
| DELETE | `/users/:id`    | 204; 409 if the user has payments (deactivate instead); an admin can't delete themselves                                                                                             |

**Catalog.** `categories`, `levels` and `courses` each have the same five
routes: `GET /<name>`, `GET /<name>/:id`, `POST /<name>`,
`PATCH /<name>/:id`, `DELETE /<name>/:id`.

- `GET /courses` takes `?search=&category_id=&level_id=&status=true|false&page=1&limit=10`
  and returns `{ courses, page, limit, total }`. Categories and levels
  come as one list with `courses_count`.
- A category or level `slug` is made from the title when it isn't sent;
  a duplicate slug answers 409.
- An unknown `category_id` / `level_id` on a course answers 400 for that
  field. Deleting a category or level that courses use, or a course with
  payments, answers 409.
- Course `price` is returned as a string (`"1200000.00"`): PostgreSQL
  `NUMERIC` is exact, and it stays exact in JSON.

**Course content** (course → sections → lessons → materials, exercises, exams → questions). List and
create go under the parent, everything else uses the item's own id:

| Method             | Path                             | Description                                                                               |
| ------------------ | -------------------------------- | ----------------------------------------------------------------------------------------- |
| GET, POST          | `/courses/:courseId/sections`    | Sections of a course, ordered by `position`; 404 if no course                             |
| GET, PATCH, DELETE | `/sections/:id`                  | One section (GET includes its lessons)                                                    |
| GET, POST          | `/sections/:sectionId/lessons`   | Lessons of a section: `title`, `description`, file `video`                                |
| GET, PATCH, DELETE | `/lessons/:id`                   | One lesson (GET includes its materials and their files)                                   |
| GET, POST          | `/lessons/:lessonId/materials`   | Materials of a lesson: `description`, files under `files` (up to 20)                      |
| GET, PATCH, DELETE | `/materials/:id`                 | One material; new `files` in a PATCH replace the old ones                                 |
| GET, POST          | `/lessons/:lessonId/exercises`   | Homework tasks of a lesson: `title`, files under `files`                                  |
| GET, PATCH, DELETE | `/exercises/:id`                 | One exercise                                                                              |
| GET, POST          | `/lessons/:lessonId/exams`       | Exams of a lesson (`title`, `pass_percent`, default 60)                                   |
| GET, PATCH, DELETE | `/exams/:id`                     | One exam (GET includes its questions with the correct answers)                            |
| GET, POST          | `/exams/:examId/questions`       | Questions: `question`, `answer_a`…`answer_d`, `correct_answer` a–d                        |
| GET, PATCH, DELETE | `/questions/:id`                 | One question                                                                              |
| GET                | `/courses/:courseId/students`    | Enrolled students with their progress (lessons done / all lessons)                        |
| GET                | `/courses/:courseId/results`     | Every exam attempt in the course, newest first                                            |
| GET                | `/courses/:courseId/submissions` | Homework sent in the course, pending first; `?status=pending                              | accepted | rejected` |
| GET, PATCH         | `/submissions/:id`               | One homework; PATCH grades it: `{ "status": "accepted", "score": 90, "feedback": "..." }` |
| GET                | `/courses/:courseId/qa`          | Students' questions in the course, unanswered first; `?status=answered\|unanswered`       |
| PATCH, DELETE      | `/qa/:id`                        | Answer a question (`{ "answer": "..." }`, again to edit it) / delete it                   |

A material and its files are saved in one transaction (all or nothing).
Deleting a course, section or lesson deletes everything inside it.

**File uploads.** Requests that carry files are `multipart/form-data`
(Postman: Body → form-data), with the text fields next to the files:

| Where              | Key           | Accepted                                                       | Max    |
| ------------------ | ------------- | -------------------------------------------------------------- | ------ |
| Course             | `banner`      | image: jpg, png, webp, gif (required on create)                | 500 MB |
| Course             | `intro_video` | video: mp4, webm, mov                                          | 500 MB |
| Lesson             | `video`       | video: mp4, webm, mov                                          | 500 MB |
| Material, exercise | `files`       | pdf, zip, rar, doc(x), ppt(x), xls(x), txt, png, jpg; up to 20 | 50 MB  |
| User               | `profile_img` | image: jpg, png, webp, gif                                     | 5 MB   |

The server saves them in `server/uploads/` (not in git) with random names
and stores the path, e.g. `/uploads/banners/<uuid>.png`, which it also
serves. A wrong type or size answers 400 for that field. The files of a
request that fails are deleted, and so are replaced files and the files of
deleted courses, sections, lessons, materials, exercises and users.
Numbers and `true`/`false` are accepted as text, the way form-data sends
them.

**Course members** (admin only). Payments aren't built yet, so the admin
links mentors and enrolls students by hand:

| Method    | Path                                  | Description                                                           |
| --------- | ------------------------------------- | --------------------------------------------------------------------- |
| GET, POST | `/courses/:courseId/mentors`          | `{ "user_id": 5 }`; 400 if the user isn't a mentor, 409 if already in |
| DELETE    | `/courses/:courseId/mentors/:userId`  | Unlink a mentor                                                       |
| POST      | `/courses/:courseId/students`         | `{ "user_id": 7 }`; 400 if not a student, 409 if already enrolled     |
| DELETE    | `/courses/:courseId/students/:userId` | Unenroll (progress and results are kept)                              |

**Mentor panel** `/api/v1/mentor` (role `mentor`). The mentor works only
in the courses they are linked to; anything else answers 403.

| Method | Path                       | Description                                                                                                                                  |
| ------ | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/courses`                 | My courses with sections, lessons and students counts                                                                                        |
| GET    | `/courses/:id`             | One of my courses with its sections                                                                                                          |
| …      | every course content route | The same content routes as the admin's (sections, lessons, materials, exercises, exams, questions, students, results), limited to my courses |

Mentors can't create courses, change users or enroll students.

**Student side** `/api/v1/student` (role `student`). Only enrolled courses
that are switched on; anything else answers 403.

| Method       | Path                         | Description                                                                                                   |
| ------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| GET          | `/courses`                   | My courses with `lessons_done`, `lessons_total` and `progress_percent`                                        |
| GET          | `/courses/:id`               | Sections and lessons, each lesson with `completed`                                                            |
| GET          | `/lessons/:id`               | Video, materials, exercises, exams (no answers) and `completed`                                               |
| POST, DELETE | `/lessons/:id/complete`      | Mark a lesson as done / not done (marking twice is fine)                                                      |
| GET          | `/exams/:id`                 | The questions without the correct answers                                                                     |
| POST         | `/exams/:id/attempts`        | `{ "answers": [{ "question_id": 5, "answer": "b" }] }`: the server counts the score; unanswered = wrong       |
| GET          | `/results`                   | All my exam attempts                                                                                          |
| GET, POST    | `/exercises/:id/submissions` | My homework for an exercise / send one: `answer` and/or `files` (form-data, up to 10); each send is a new row |
| GET          | `/submissions`               | All my homework with its status, score and feedback                                                           |
| GET, POST    | `/lessons/:id/qa`            | Questions and answers of a lesson / ask one: `{ "question": "..." }` (3+ characters)                          |
| DELETE       | `/qa/:id`                    | Delete my own question while it has no answer (409 after it is answered)                                      |

Errors are always JSON: `{ "error": "..." }`, plus `details` for
validation errors (400). The client gets only "Internal server error" for
a 500; the real cause goes to the terminal and to `server/logs/error.log`
(time in Tashkent, method and path, stack trace; request bodies are never
logged).

### Testing the API with Postman

The `postman/` folder has a collection with every request and a test on
each one (status codes, response shape, no password hash, the cookie,
the error cases).

1. In the Postman app: **Import** → select both files in `postman/`
   (choose **Replace** if it says the collection already exists).
2. **Settings → General → Working directory**: choose this repo's
   `postman/` folder. The upload requests take their test files from
   `postman/fixtures/`.
3. Select the **IT Live LMS (local)** environment and fill in
   `adminPhone` and `adminPassword` (`SEED_ADMIN_PHONE` and `SEED_ADMIN_PASSWORD` from `server/.env`).
4. With the database and server running, open the collection and click
   **Run**.

Or from the terminal with the [Postman CLI](https://learning.postman.com/docs/postman-cli/postman-cli-overview/):

```bash
postman collection run postman/it-live-lms.postman_collection.json \
  -e postman/local.postman_environment.json --working-dir postman \
  --env-var "adminPhone=+998901234567" --env-var "adminPassword=..."
```

## Database

22 tables in two files, split so each one can be imported into
[drawSQL](https://drawsql.app) as a diagram (the free plan allows 15
tables per diagram), plus one setup file:

| File                                   | Contents                                              |
| -------------------------------------- | ----------------------------------------------------- |
| `drawsql-1-users-courses-payments.sql` | users, roles, courses, mentors, enrollments, payments |
| `drawsql-2-course-content.sql`         | sections, lessons, materials, exams, progress, Q&A    |
| `setup-timezone-and-triggers.sql`      | Tashkent time zone, auto-updating `updated_at`        |

Docker Compose loads all three automatically the first time the database
starts with an empty volume. A database that already has data gets later
changes from `docs/database/migrations/` (each file says how to run it):
`001-course-mentors.sql` adds the mentor ↔ course link,
`002-exercise-submissions.sql` homework, `003-lesson-questions.sql` the
lesson Q&A. The production start runs every migration (they are safe to
run twice).

## What's built

- [x] Database schema
- [x] Project setup: Docker database, Express + TypeScript API, React +
      TypeScript client, connected through a proxy
- [x] API connected to the database (`GET /api/health` reports server and
      database status)
- [x] Login by phone and password (JWT in an httpOnly cookie), who-am-I,
      logout, JSON errors with an error log file
- [x] Admin: users (list, search, create, edit, activate/deactivate, delete) and dashboard stats
- [x] Admin: categories, levels and courses (CRUD with search, filters and
      pagination)
- [x] Admin: sections, lessons, materials
- [x] File uploads (form-data): course banner and intro video, lesson
      video, material and exercise files, profile photo
- [x] Student API: my courses with progress, lessons, marking lessons done, exams scored on the server, my results
- [x] Mentor API: my courses, the same content tools limited to them, students with progress, exam results
- [x] Admin: exercises, exams and questions; linking mentors and enrolling students
- [x] React client: login with a role guard, admin dashboard (stats,
      users, courses, categories and levels), mentor courses, student
      courses with lesson progress
- [x] Course content editor for admins and mentors (sections, lessons with
      video, materials, tasks, exams and questions), enrolling students and
      linking mentors
- [x] Homework: students send answers and files, mentors accept or return
      them with a score and feedback; students take exams in the browser
- [x] Figma look for the app shell (dark sidebar, top bar), Uzbek with an
      English switch
- [x] Deploy on Render
- [x] User pages per role (mentors, admins, assistants, students), user
      profiles, editing users, my profile with password change, Excel export
- [x] Lesson Q&A (Savol-javoblar): students ask under a lesson, mentors
      and admins answer from the course page
- [ ] Registration/OTP (needs SMS)
- [x] Public landing page from the Figma, with GSAP scroll motion and a 3D hero
- [ ] Payments, comments, reviews, certificates

## Credits

UI design: IT Live Academy (Figma).
