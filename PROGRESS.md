# Progress

Last updated: 2026-12-07

## Current step (2026-11-26): React client MVP, done

The user asked on 2026-11-26 to finish the project quickly so it can be
shown on Upwork, Fiverr, Contra, Behance and to employers ("you do it":
Claude writes the code and explains it in `docs/how-it-works.md` §12).

**Built** (`client/`, not pushed yet):

- Stack from the Decisions list, now confirmed: React Router 8, TanStack
  Query 5, react-hook-form 7 + zod 4 (`@hookform/resolvers`), Tailwind 4
  (`@tailwindcss/vite`), shadcn/ui 4 (`radix-nova` preset, Radix, lucide
  icons, Geist font, sonner toasts). Root `npm run dev` starts server +
  client with `concurrently`.
- Login (phone + password) and `RequireRole` guard via `/auth/me`; any 401
  clears the cached user → back to login. Roles route to `/admin`,
  `/mentor`, `/student`; assistant gets an honest "no panel yet" page.
- Admin: dashboard (stats cards, users by role, newest users and
  courses), users (search, role filter, pagination, add user,
  activate/deactivate, delete with confirm), courses (cards, search,
  category/level filters, pagination, create/edit with banner upload as
  form-data, delete), categories & levels (add, delete).
- Mentor: my courses with counts. Student: my courses with progress, a
  course page with sections/lessons and mark done / undo.
- Loading skeletons, empty states and error states with "Try again"
  everywhere; server 400/409 field errors shown under the field.
- Checked in the browser against a scratch copy of the server and a
  throwaway Postgres cluster (data created through the API): every page
  above, wrong password, validation, 409 taken phone, pagination, role
  redirect (student → `/admin` goes to `/student`), 404, server down →
  error state → back after "Try again", mobile width. `npm run lint` and
  `npm run build` are clean.
- Screenshots (later moved to `docs/showcase/`, 2026-11-30; 1440×900, headless Edge via CDP),
  used in the README.

**Not built in the client yet:** course content screens (sections,
lessons, materials, exercises, exams), linking mentors / enrolling
students, editing users, revenue card (no payments yet), exams for
students.

Pushed 2026-11-26 (`86dab61..9a5e757`, user said "Yes, push").

### Deploy prep (2026-11-26, user: "продолжай", deploy to subdomains or Netlify for now; a VPS with the Telegram bot comes later)

- **Demo data:** `npm --prefix server run db:seed-demo`
  (`src/scripts/seed-demo.ts`, banners in `server/demo/banners/`): 6
  courses, 2 mentors, 1 assistant, 6 students, sections, lessons,
  enrollments, progress. One transaction; skips if the demo phones exist;
  password from `SEED_DEMO_PASSWORD`; phones `+998000000201` (mentor),
  `+998000000301` (assistant), `+99800000040x` (students). Tested twice
  on a fresh scratch DB (second run: "already there"). Not run on the
  user's real DB.
- **Production:** root `npm run build` / `npm start`; with
  `NODE_ENV=production` Express serves `client/dist` with an
  `index.html` fallback (one origin, no CORS). Tested on port 4100:
  pages, deep links, assets, API 404 JSON, missing upload 404, login in
  the browser.
- **Dockerfile** (multi-stage, Node 24 Alpine, user `node`) +
  `.dockerignore`; `db:seed:prod` / `db:seed-demo:prod` run the compiled
  seeds inside the image. Tested 2026-11-26: image builds (274 MB), seeds
  ran inside it against a throwaway Postgres container, health, pages,
  login and banners from the uploads volume work; test containers,
  network, volumes and image removed afterwards. Docker Desktop was
  started for this (the user's `it-live-lms-db` came up with it).
- **Hosting is the open question (ask the user):** Netlify only hosts
  static files, so it can serve the client but not Express + PostgreSQL +
  uploads. Options: (a) wait for the VPS (Docker image above + Postgres +
  Nginx/HTTPS on a subdomain); (b) now: client on Netlify with a
  `/api/*` + `/uploads/*` proxy rewrite to an API on a free host (Render,
  Railway, Fly) with a free Postgres (Neon); free hosts lose uploaded
  files on restart unless a disk/volume is added. Creating those accounts
  is the user's step.

**Hosting decided 2026-11-27: free hosts now** (user picked "Free hosts
now"); the VPS comes later. Chosen: **Render** for both the service and
the database (one account, `render.yaml` Blueprint; Netlify not needed,
since Express serves the client). Done for it, tested in Docker on an
empty Postgres 18 and after a restart:

- `server/start.sh` (image CMD): `setup-db.js` creates the schema from
  `docs/database/` if `users` is missing (one transaction), then
  `seed.js`, then `seed-demo.js` when `SEED_DEMO_PASSWORD` is set, then
  the server. Restart logs: "already there" for all three.
- Demo banners now live at `/uploads/demo/b1..b6.png`, baked into the
  image (Render free loses runtime files on restart); `seed-demo` copies
  them there locally too.
- Render needs the user's account. There is an official Render MCP
  connector (`https://mcp.render.com/mcp`); once the user connects it,
  Claude can create the service and database. Otherwise: New →
  Blueprint in the Render dashboard.

**Deployed 2026-11-27** (user: "да запуш … сделай сам", connected the
Render connector). Pushed `340abcc`; Claude created the Blueprint
`exs-dc4ncom1egvs73947he0` (workspace `tea-dc4n8v2jnfac73eocd1g`) and
approved it: web service `it-live-lms-5csu` (`srv-dc4nd6ajnfac73eoqgug`,
free, Frankfurt, auto-deploy on every push to `main`) and Postgres 18
`it-live-lms-db-5csu` (`dpg-dc4ncrijnfac73eope50-a`, free). **Live:**
https://it-live-lms-5csu.onrender.com: health ok, schema created by
`setup-db`, pages, `/uploads/demo` banners. The three `SEED_*` values
were left empty: Claude must not type passwords, so the start skipped
the admin and the demo data.

**2026-11-27 12:35 UTC:** the user set the three `SEED_*` values; the
redeploy logged "Admin was created successfully" and "Demo data
created". Checked read-only in the Render DB: 1 admin, 2 mentors, 1
assistant, 6 students, 6 courses, 12 lessons, 10 enrollments; live
pages, 6 banners, 401 on a wrong password and on admin routes without a
cookie. The user signed in on the live site and confirmed it works (2026-11-27).

**Next:** Then add the demo logins
(phones `+998000000201` mentor, `+998000000401` student) to the README if
the user wants the demo password public.

### Showcase (2026-11-30, asked through the parent session for the owner: "show what we built … like a professional developer")

`docs/showcase/`: six 2880×1800 screenshots (login, dashboard, users,
courses, mentor, student course), `cover-1600x1200.png` (name, value
line, stack logos from simple-icons CC0, real screenshots),
`walkthrough.mp4` (37.5 s, 1440×900, ~1 MB: a real CDP screencast of
the production build with a drawn cursor, sped up 1.7x, plus an end card
with the live and GitHub links) and `portfolio.md` (Upwork/Contra,
Behance and hh.uz texts). All made from a scratch DB filled by
`seed-demo`. README now opens with the cover and has a "Tech stack and
engineering" section. Mentor and student views were already built
(2026-11-26); no new app features in this step. Demo password is the
owner's; not written anywhere.

### Figma vs built (audit 2026-11-30, asked through the parent session: "identical to Figma, don't miss anything", plus an animated landing)

Figma file `F8MPgJDOxGP5LCN6KI9Kw7` (ids in CLAUDE.md). Frame lists came
from `get_metadata` (saved to disk, parsed by name). **The Figma MCP hit
the Starter-plan call limit after 9 calls**, so only 5 frames were seen
as images (`docs/figma/`: admin dashboard, courses, lesson content
tabs, login, the whole landing page). The rest is known by frame name
only. To match the other screens pixel by pixel, the owner exports the
frames as PNG (Figma → select frames → Export) into `docs/figma/`, or
upgrades the Figma plan.

| Figma page / section (frames)                                                                                                                                                         | Built?                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth: Login, Registration (2), OTP (2), Reset password                                                                                                                                | Login only. Registration/OTP/reset need an SMS provider: not built                                                                                                                                                                                                          |
| 404                                                                                                                                                                                   | Built (own style)                                                                                                                                                                                                                                                           |
| Admin: Dashboard (2)                                                                                                                                                                  | Built; Figma shows 5 count cards (admins, mentors, assistants, students, courses), top bar with notifications, settings, language selector, profile                                                                                                                         |
| Admin: Users → Mentors (7), Administrators (4), Assistants (5), Students (5)                                                                                                          | Built 2026-12-01: page per role, user profile page, edit dialog, Excel export                                                                                                                                                                                               |
| Admin: Courses (11), Course categories (5)                                                                                                                                            | Courses cards + create/edit; categories & levels page                                                                                                                                                                                                                       |
| Admin: Sections (4), Lessons (4), Lesson materials/tasks/exams (12)                                                                                                                   | **API done, no screens**                                                                                                                                                                                                                                                    |
| Admin: Profile (3)                                                                                                                                                                    | Built 2026-12-01 (`/admin/profile`; mentors and students have `/…/profile` too)                                                                                                                                                                                             |
| Admin: Payments (3), Comments (1)                                                                                                                                                     | Not built (no payments; no comments table)                                                                                                                                                                                                                                  |
| Admin: Results (1)                                                                                                                                                                    | API done (`/courses/:id/results`), no screen                                                                                                                                                                                                                                |
| Mentor: Courses (10), Sections (2), "add in tabs" sections/lessons/materials/exams (8), Students (5), Assistants (5), Results (2), Questions/Q&A (2), Profile (3), Comments, Payments | Course editor, students, homework, results; Q&A tab built 2026-12-07                                                                                                                                                                                                        |
| Student: Main (1), Video view (6 + sidebar), Mobile (10: Q&A, materials, task, result, quiz)                                                                                          | My courses + course page + mark done; **no lesson/video page, exams, homework**                                                                                                                                                                                             |
| Landing: Landing, Courses, Course single page (12), About us, Auth (7), Tablet (5), Mobile (6)                                                                                        | Landing, catalog (Courses), course page and About us built 2026-12-01 (PR #2, merged). Left out: the sign-up / OTP / payment modals (course page frames 02-09), comments, gallery and certificates on About us, the contact form (frame 11). Tablet frames not exported yet |
| Certificate                                                                                                                                                                           | Not built                                                                                                                                                                                                                                                                   |

**Done 2026-11-30 (steps 1-5 below):** homework backend (`3d80dad`);
content editor for admins and mentors (course tabs: sections, students
with enrol/unenrol, mentors link/unlink, homework review, results; section
→ lessons with video; lesson → materials / tasks / exams + questions
editor); student lesson page (video, materials, tasks with upload and
history, exams) and exam page; mentor review with score and feedback; app
shell restyled to the Figma (dark sidebar, iTlive wordmark, "BOSHQARUV
PANELI" pill, top bar with language select and profile), dashboard with the
five Figma count cards; Uzbek UI by default with an English switch
(`lib/i18n.ts`, `i18n-uz.ts`, ~250 strings). Checked in the browser on a
scratch DB: admin created a material with a file, a task, an exam with
questions; the student sent homework and passed the exam (100%); the
mentor accepted it with 92/100 and feedback; English switch works. Not
done from the Figma list: notifications/settings buttons (no backend, so
not drawn), profile pages, payments, comments, Q&A, registration/OTP,
certificates, per-role user pages, Excel export. Landing page: proposed as
its own session (card "Animated landing page for IT Live LMS").

**Showcase refreshed 2026-11-30:** `docs/showcase/` now has 8 screenshots
of the new screens (Uzbek UI), the cover with 181 tests / 21 tables, and a
39 s walkthrough of the course builder, homework and exam; the old
`docs/screenshots/` folder was removed. Pushed 2026-11-30 (`b502f2f..cf0db5a`). Render had not auto-deployed since
2026-11-27 (the repo shows in Settings, but the Render GitHub App is not
installed, so no webhook; re-checked after pushing `6df325c`; see
CLAUDE.md); deployed by hand with
`trigger_deploy` (`dep-dc6isl8u01pc73chrvqg`): live bundle has the new
screens, "Migrations checked: 2" in the log, Render DB 21 tables / 19
triggers with the data kept (6 courses, 10 users).

**Order agreed with the request:** (1) homework submissions + grading
(new table, migration 002, API, Postman); (2) admin/mentor content editor
(sections → lessons → materials / tasks / exams + questions, video);
(3) student lesson page (video, materials, tasks with submission, exams);
(4) mentor review and grading; (5) app shell in the Figma style (dark
sidebar, top bar, Uzbek with a language switch); (6) landing page with
motion; (7) docs and showcase refresh. Payments, comments, Q&A,
registration/OTP and certificates stay out until they have a backend.

### Landing page (2026-11-30, side session, PR #1, merged as `ab48c4c`)

- `client/src/features/landing/`: header (logo, nav, Kurslar dropdown of
  real categories, O‘z/En, light/dark), hero with a lazy react-three-fiber
  scene (7 glossy code tiles, float, pointer parallax, scroll turn; CSS
  copy shown first), Ommabop kurslar (real courses, category chips,
  "see all" when there are more than 6), Bizga qo‘shiling, the blue band
  with a canvas dotted world map, Tajribali Mentorlar (real mentors,
  initials when no photo), footer. GSAP + ScrollTrigger via `useGSAP`;
  reduced motion → no 3D, no scroll animation.
- Left out on purpose (no data or no backend): Izohlar testimonials, star
  ratings, favourite hearts, mentor social links, Intro video,
  Terminlar / Xavfsizlik links, registration (buttons say Kirish and go to
  `/login`). Contacts added 2026-11-30 from the owner (phone, Telegram, email,
  website): "Bog‘lanish" in the nav scrolls to the footer block
  (`contacts.tsx`). The header also kept its background at the page bottom
  only after replacing the `onToggle` (end: max) check with `scroll() > 8`.
- Server: `GET /api/v1/public/courses|categories|mentors` (no auth,
  zod query, 60 s cache header). Postman folder **Public site** (5
  requests). Whole collection on a scratch DB with demo data: 186
  requests, 345 assertions, 0 failed.
- `/` shows the landing to logged-out visitors (`HomeRedirect` in
  `require-role.tsx`); logged-in users still go to their panel (checked).
- New deps: gsap 3.15.1, @gsap/react 2.1.2, three 0.187, @react-three/fiber
  9.8.2, @fontsource-variable/inter (the Figma font). Chunks: landing
  147 KB (55 gzip), 3D 925 KB (245 gzip, lazy), main bundle unchanged.
- Checked with headless Edge at 1440 and 390, dark theme, reduced motion,
  English, category filter. Cloud Postman copy synced 2026-11-30 (Postman
  desktop app, Import from the raw GitHub link → Replace; Public site
  folder is there, no duplicate).

### Landing page live (2026-11-30)

The owner merged PR #1 (landing, `14f7f82`) on GitHub; pulled `ab48c4c`
here. Checked: client lint and build clean (three.js hero is its own lazy
chunk, 925 KB; landing chunk 148 KB), server `tsc` clean, whole Postman
collection on a scratch DB **186 requests, 345 assertions, 0 failed**.
Deployed by hand (`dep-dc6jc4e1egvs73fatme0`, Render still has no GitHub
webhook); the live site serves it, `/api/v1/public/courses` answers, and
the landing renders at 1440 and 390 px (3D hero, real courses and
mentors). Showcase: `docs/showcase/00-landing*.{png,jpg}`, the cover now
leads with the landing, README shows it first.

### Public pages (2026-12-01, side session, PR #2, merged)

Asked through the parent session for the owner ("продолжай с оставшимися
экранами из Figma"): the catalog, the course page and About us from the
Figma Landing section.

- **Figma frames saved offline** in `design/figma/` (Courses, Course single
  page 01-11, About Us, Mobile 1-4; list with node ids in its README) and
  `design/tokens.md`. The Figma MCP was still over its Starter limit on
  2026-12-01 and the desktop Dev Mode MCP is off, so the frames came out
  through Chrome: the file's `figma` plugin API in the page
  (`node.exportAsync`), all frames packed into one download (Chrome blocks
  a burst of separate downloads), split locally.
- **Server:** `/public/courses` now takes `level_id`, `search` (title or
  category, `%`/`_` escaped) and `page`, and answers `page`/`limit`;
  new `GET /public/courses/:id` (zod params; mentors, sections with lesson
  titles only; 404 when missing or switched off), `/public/levels`,
  `/public/stats`. A level switched off now hides its courses too.
  Postman **Public site**: 8 new requests. Whole collection on a scratch DB
  with demo data: **194 requests, 365 assertions, 0 failed**.
- **Client:** `PublicLayout` (header, footer, theme, title, hash scroll
  that follows late layout) now wraps the landing and the new pages; routes
  in `features/landing/public-routes.ts` (two lines in `router.tsx`).
  `/courses`: search (300 ms debounce), level select, category chips,
  load more (`useInfiniteQuery`, 9 per page), filters in the URL, empty
  state with "clear filters". `/courses/:id`: blue band, sticky price card
  (button → `/login`, no fake enrol/buy), mentors, curriculum accordion,
  intro video dialog when the course has one, more courses of the
  category, 404 state. `/about`: real text, live stats with a count-up,
  roles, mentors. Header links are real routes now (Kurslar dropdown →
  `/courses?category=`), the landing "see all" goes to the catalog, course
  cards link to their page.
- Checked with headless Edge at 1440 (uz, light) and 390 (en, dark), plus
  filters, links, accordion, dropdown, `/#mentors` from another page and
  the stats count-up. Client lint and build clean, server `tsc` clean.

### Users and profiles (2026-12-01, owner: "продолжай с оставшимися экранами из Figma")

- Public pages (catalog, course page, about) handed to the landing session
  (local_e9f17f3a), on its own branch/PR.
- Built here: sidebar group Foydalanuvchilar → all / mentors / admins /
  assistants / students (`UsersPage fixedRole`), status filter, search by
  email too, avatars; `/admin/users/:id` profile page with edit (all fields,
  new password, photo), activate, delete; `/<panel>/profile` for every role
  (edit, change password); top bar shows the photo and a "My profile" item.
- Server: `/api/v1/profile` (GET, PATCH, PATCH /password),
  `GET /admin/users/export` (.xlsx, write-excel-file 4.1.1), list rows carry
  `profile_img`, `job`, `courses_count` (mentor: course_mentors), `/auth/me`
  carries `profile_img`, empty email/info → NULL.
- Postman: 2 export requests in Admin → 2. Users, new folder Admin → 7. My profile (9 requests; the password "change" sets the same password,
  so a run never changes the real admin password), Cleanup is now 8.
  Whole collection on a scratch DB with demo data: **197 requests, 367
  assertions, 0 failed**. Checked in the browser at 1440 and 390: role
  pages, profile page, edit + save, my profile, password errors under the
  fields, mentor's own profile.
- Still not built from the Figma: payments, comments, Q&A,
  registration/OTP, certificates, notifications/settings buttons.
- Pushed 2026-12-01 (`8ce624f..1e92d64`, owner: "Yes, push"). Render
  auto-deployed it on its own (`dep-dc77037b9u1s7383m6t0`, live in 2 min):
  the live bundle has the new screens, health ok.

### Lesson Q&A (2026-12-07, owner: "продолжай … не останавливаться")

- Synced first: local `0485568` (PROGRESS note) rebased onto
  `origin/main` after PR #2 (public pages, `c2773af`) → `481f8dd`.
- New table `lesson_questions` (22 tables, 20 triggers), migration
  `003-lesson-questions.sql`. Tested: a DB built from the old schema +
  all migrations (twice) equals a fresh load (columns, FK rules, counts).
  **Not applied to the owner's local Docker DB yet** (Docker was not
  running): run the 003 command from CLAUDE.md next time. Render applies
  it on start (`setup-db` runs every migration).
- API: student `GET/POST /lessons/:id/qa`, `DELETE /qa/:id` (own,
  unanswered only, else 403/409); content router (admin + mentor guard)
  `GET /courses/:courseId/qa?status=`, `PATCH /qa/:id` (answer),
  `DELETE /qa/:id`. Access kind `qa` in `access.service.ts`.
- Client: `features/qa/` (api, `QuestionItem`, `CourseQaTab`,
  `LessonQa`), tab "Savol-javoblar" on the course page and the student
  lesson page; tab bars now wrap on mobile. 25 Uzbek strings.
- Postman: 17 requests in Mentor and student (3, 4, 5). Whole collection
  on a scratch DB with demo data: **222 requests, 413 assertions, 0
  failed**. Browser: student asked (and got the 3-character error),
  mentor answered (empty answer error first), student saw the answer
  without a delete button; mobile 375 checked.
- Still not built from the Figma: payments, comments, registration/OTP,
  certificates, notifications/settings buttons. Free Render Postgres
  expires 2026-12-27 (owner can't pay now): recreate a free one before
  then and re-seed.

### Client notes for the next session

- `client/src/components/ui/` is shadcn-generated: ESLint ignores it,
  Prettier formats it. Add components with
  `npx shadcn@latest add <name> -y` from `client/`. Its `cn` helper comes
  from shadcn's own npm package `cn` (checked: maintainer shadcn), not
  clsx + tailwind-merge.
- `npx shadcn init` needs `-t vite -b radix -p nova`, otherwise it waits
  on an interactive preset prompt.
- TypeScript 6 in the client: `baseUrl` is deprecated (TS5101), so the
  `@/*` alias is `paths` only (`tsconfig.json` and `tsconfig.app.json`)
  plus `resolve.alias` in `vite.config.ts`.
- The React Compiler lint rules reject `setState` inside an effect and
  RHF `watch()`; use event handlers / `useWatch` / `useSyncExternalStore`
  (see `hooks/use-mobile.ts`). No `eslint-disable` comments (no-comments
  rule).
- `API_PROXY_TARGET` env var points the Vite proxy elsewhere (default
  `http://localhost:4000`); used to test against a scratch server on 4100.
- Vite's dev proxy answers 500 with no JSON when the API is down;
  `api()` turns any non-JSON 5xx into "The server isn't responding".
- First page load on the Vite dev server takes several seconds (dependency
  pre-bundling); screenshots need a warm-up load.
- The project `CLAUDE.md` is deleted in the working tree (not by Claude,
  not committed). Asked the user before touching it.

## Deadline (set 2026-11-21)

The user came back after ~3 weeks of video-editing work (they now speak
Russian in chat; answer in Russian). **Tuesday 2026-11-24: exam + the
teacher reviews the admin dashboard.** The teacher built only a backend
(Express + PostgreSQL via pgAdmin, tested in Postman, no frontend), fast
and not polished. The user wants the admin dashboard finished by then,
consistency over perfection.

Plan agreed 2026-11-21: for Tuesday, finish the **admin backend API**
(Postman-tested, same scope as the teacher's); the React frontend (old
step 3e) comes after the exam.

**Working mode changed 2026-11-23:** the user said "сам сделай все"
(build it yourself) for the rest of the exam work, after the "mix" mode
of 2026-11-21 (user wrote login, `requireRole`, the first `listUsers`
draft). Claude now writes the code and explains it in
`docs/how-it-works.md` so the user can defend it. Teaching mode returns
after the exam unless the user says otherwise.

**Commits (user's decision 2026-11-23):** Claude may commit, with the
user's own git identity (KomilovIslombek) and **no Co-Authored-By
line**, so GitHub shows only the user. Still ask before every push.

### Admin API status (2026-11-23): all of it done

All routes under `/api/v1/admin`, behind `requireAuth` +
`requireRole("admin")` in `routes/admin.routes.ts`. Full Postman run on
a scratch copy: **85 requests, 167 assertions, 0 failed, run twice, no
500s**, the test data cleans itself up (only the admin is left).

- **Login** (phone + password), `/me`, logout, JSON errors, error log
  file: done earlier (`8677d87`, `cc43c78`).
- **Users** (`d2ec061` for the list; the rest on 2026-11-23): list
  (`role`, `search` by name/phone, `status`, pagination), get one (full
  profile + `courses_count`, `findUserDetailsById`), create (bcrypt 12,
  `INSERT ... SELECT` for the role id, 409 naming phone/email), PATCH
  (password re-hashed, role looked up, `status: false` deactivates),
  DELETE (409 with payments). An admin can't deactivate, demote or delete
  themselves (400). `routes/user.routes.ts`.
- **Stats** `GET /admin/stats`: users total/active/by_role, courses
  total/active, categories, enrollments, succeeded payments, revenue and
  revenue this month (strings).
- **Categories, levels, courses** (`d2ec061`): CRUD, course list with
  search/filters/pagination, slug from the title, 409/400 mapping from
  PostgreSQL codes.
- **Content** (`routes/content.routes.ts`): `/courses/:courseId/sections`,
  `/sections/:id`, `/sections/:sectionId/lessons`, `/lessons/:id`,
  `/lessons/:lessonId/materials`, `/materials/:id`. Section GET includes
  lessons, lesson GET includes materials + files (`json_agg`). Material
  - files in one transaction (`utils/sql.ts → withTransaction`; rollback
    checked by hand), PATCH `files` replaces the list. Files are links for
    now.
- **Postman:** repo collection = Health, Auth, Errors, Admin (Login, Stats,
  Users incl. student login → 403, Categories, Levels, Courses, Course
  content, Cleanup, 401 without cookie). Generator script lived in the
  scratchpad (gone after reboot); edit the JSON directly next time.
  **Cloud copy not updated**: too big to send through `putCollection`
  by hand (47 KB). The user re-imports the repo file in the Postman app
  (Import → Replace). Their environment already has `adminPhone` /
  `adminPassword`.
- **Docs:** README API section rewritten; `docs/how-it-works.md` §5.1–5.4
  (catalog, users, stats, content) and §11 (step-by-step demo for the
  teacher).

### Mentor and student APIs (2026-11-24, by Claude, user asked "сделай также этапы студента и ментора", no payments)

- **Schema:** new table `course_mentors` (course_id, user_id, UNIQUE pair,
  both FKs CASCADE) in `drawsql-1` (now 9 tables, 19 in total) + trigger
  (17 triggers). Answers open question 1: any number of mentors per
  course. **First migration:** `docs/database/migrations/001-course-mentors.sql`
  (idempotent, in a transaction). Tested on a scratch DB built from the
  old schema: same result as a fresh load. **Applied to the user's real
  Docker DB on 2026-11-24** (18 → 19 tables, data kept).
- **Access guard:** `services/access.service.ts → courseIdOf(kind, id)`
  walks question → exam → lesson → section → course in SQL;
  `middleware/course-access.middleware.ts` builds guards: `allowAll`
  (admin), `mentorOwnsCourse`, `studentEnrolled` (enrolled AND course
  status true). Bad id / missing item → passes on, so the controller
  answers 400 / 404; otherwise 403 with a message.
- **`routes/content.routes.ts` is now `createContentRouter(guard)`**,
  mounted by the admin router with `allowAll` and by the mentor router
  with `mentorOwnsCourse`. New content routes in it: exercises (+ files,
  `exercise.service.ts`, same transaction pattern as materials), exams,
  questions (`exam.service.ts`, admins/mentors see `correct_answer`),
  `GET /courses/:courseId/students` (progress) and `/results`.
- **Admin only:** `GET/POST /courses/:courseId/mentors`,
  `DELETE .../mentors/:userId`, `POST /courses/:courseId/students`,
  `DELETE .../students/:userId` (`enrollment.service.ts`: INSERT ... SELECT
  with the role check → 400 if wrong role, 409 if already in).
- **Mentor** `/api/v1/mentor` (`mentor.routes.ts`): `GET /courses`,
  `GET /courses/:id` (+ sections), then the whole content router.
- **Student** `/api/v1/student` (`student.routes.ts`,
  `student.service.ts`): `GET /courses` (progress), `GET /courses/:id`
  (sections → lessons with `completed`), `GET /lessons/:id` (materials,
  exercises, exams without answers), `POST/DELETE /lessons/:id/complete`
  (ON CONFLICT DO NOTHING), `GET /exams/:id` (no `correct_answer`),
  `POST /exams/:id/attempts` (scored on the server, unanswered = wrong,
  passed = score ≥ pass_percent, saved in `exam_attempts`),
  `GET /results`.
- **Postman:** new top-level folder **Mentor and student** (1. Setup, 2. Mentor, 3. Student, 4. Mentor sees the results, 5. Cleanup); generator
  script in the scratchpad (`gen/add-roles-folder.mjs`, may be gone).
  Whole collection on a scratch copy: **159 requests, 288 assertions, 0
  failed, run twice, no 500s, DB clean afterwards** (only the admin).
  By hand also: course switched off → student 403 and empty list;
  unlinked mentor → 403; mentor has no enrollment routes (404).
  **Cloud copy still not synced**: the user re-imports the file.
- **Docs:** README API (exercises, exams, members, mentor, student),
  `docs/how-it-works.md` §5.5 and §11 step 4б.
- **File uploads (2026-11-24, user: "при публикации видео, фото, файлов
  должно быть form-data"):** multer 2.5.0 (published 2026-10-22, 0 audit
  issues). Course `banner` (required) + `intro_video`, lesson `video`,
  material/exercise `files` (up to 20), user `profile_img`; type checked by
  extension and MIME, size limits 500/500/50/5 MB; failed requests delete
  their files; replaced and deleted items' files are removed from disk.
  The schemas no longer take file fields as strings. Postman: all
  file-carrying requests are form-data now, plus new checks (download the
  banner, no banner, .exe, video as banner, replace banner → old file 404,
  profile photo). Whole collection on a scratch copy: **166 requests, 306
  assertions, 0 failed, twice, uploads folder empty afterwards**; by hand
  a 6 MB photo → 400 "File too large".
- **First full run in the Postman app on the real server (2026-11-24): 166
  requests, 306 assertions, 0 failed**, DB and uploads clean afterwards.
  Before that the app run failed with 401s: the app runs subfolders before
  loose requests, so Admin was regrouped into numbered subfolders. The
  user's workspace had been linked to `postman/fixtures` (Local View);
  Claude disconnected it, re-imported the file (Replace) and set Working
  directory = repo `postman/`. A "Test Student 1" (id 4, made by the user
  at 18:34) is still in the real DB.
- **Comments removed from all server code** (user asked, 2026-11-24).
- The user said "уберу лишний API" then "оставь, не укорачивай": the
  collection keeps every request.
- **Not done:** homework submissions and grading (no table yet),
  payments (user: not now), assistants, certificates (the client came
  on 2026-11-26).

**Not done:** payments, homework grading, the client screens for course
content, first deploy.

**Next:** the user re-imports the Postman collection, runs it against
their real server, and reads §5.1–5.4 and §11 before the exam
(2026-11-24). 2026-11-23 evening: the real server was started by Claude
in a Terminal tab ("LMS server") on port 4000 after the user stopped
their other project (`C:/n6-fullstack/native-tasks/it-live-LMS-native`,
nodemon on the same port; it answers `{"status":"OK"}`, ours
`{"status":"ok","database":"ok"}`). Health, 401 and login checks pass
against the real DB. The user forgot the pgAdmin password: §8 now says
which of the two it is (database `POSTGRES_PASSWORD` in root `.env` vs.
pgAdmin's master password, reset in its dialog). §11 is now a full demo
script: morning checklist, 7-part show with what to say per request,
FAQ pointers.

## Step 3 log (backend auth, done)

**Step 3: login and roles.** Small pieces, one at a time:
the user writes the code; Claude explains, tests the approach in a
scratch folder first, and reviews.

- **3a. Seed script: done** (2026-10-30, `8c9e686`). `npm run db:seed`
  (`server/src/scripts/seed.ts`) inserts roles admin=1, mentor=2,
  assistant=3, student=4 and the first admin from `SEED_ADMIN_EMAIL` /
  `SEED_ADMIN_PASSWORD` in `server/.env`, hashed with bcryptjs (cost 12).
  `ON CONFLICT DO NOTHING` makes it re-runnable. Lessons from the review:
  `await` inside a plain `for` (not `for await`), the id is in
  `result.rows[0]`, not the result object.
- **3b part 1. Login without a token: done** (2026-10-30, `b7f6eae`). `POST /api/v1/auth/login`. Structure:
  `src/app.ts` (app, `express.json()`, `/api/health`, mounts
  `/api/v1/auth`), `src/index.ts` (only `listen`), `routes/auth.routes.ts`,
  `controllers/auth.controller.ts`, `schemas/auth.schema.ts`
  (`loginSchema`, `LoginInput`), `services/user.service.ts`
  (`findUserByEmail`, JOIN roles, `r.title AS role`). Responses: 200
  `{ user }` without `password_hash`; 400 `{ error, details }`; 401
  "Invalid email or password" for unknown email and wrong password alike;
  403 when `status = false`. The user ran all 4 curl cases in Git Bash
  with the expected results. `server/tsconfig.json` now has
  `noUncheckedIndexedAccess`, and `npm run typecheck` (`tsc --noEmit`) is
  clean. Lessons from the review: `import type` for types, check `null`
  before using a value, `return` on every early response, one response
  shape.
- **3b part 2. JWT in an httpOnly cookie: done** (2026-10-30, `d199b7f`).
  `src/utils/jwt.ts`: `JWT_SECRET` from `server/.env` (fail fast),
  `TokenPayload = { sub: string; role: string }`, `signToken` (1 day),
  `verifyToken` (`as TokenPayload`). Login sets cookie `token` with
  `httpOnly`, `sameSite: "lax"`, `secure` in production, `maxAge` 1 day;
  no cookie on failure. TypeScript lesson: an `if (!x) throw` check at
  module level doesn't carry into a function declaration, so copy it into
  `const JWT_SECRET: string = secret` after the check.
- **3c part 1. Who am I: done** (2026-10-30, `9f01a38`). `cookieParser()`
  after `express.json()`; `src/types/express.d.ts` adds
  `user?: TokenPayload` to Express's `Request` (declaration merging);
  `src/middleware/auth.middleware.ts` → `requireAuth` (401 "Not logged
  in!" without a cookie, 401 "Session expired or invalid" when
  `verifyToken` throws, else `req.user` + `next()`); `findUserById`
  (no `password_hash`); `GET /api/v1/auth/me` loads the user fresh from
  the DB and returns 401 if the user is gone or deactivated.
  `cookies.txt` (curl's cookie jar) is in the root `.gitignore`. Lesson
  from the review: `pool.query<T>` and `as` are promises to TypeScript,
  not checks; a SELECT typo (`u.id, u.id`) passed the type-check.
- **3c part 2. JSON errors: done** (2026-10-30, `4a1e6d6`).
  `src/middleware/error.middleware.ts`: `notFound` (404 JSON for unknown
  `/api` routes) and `errorHandler: ErrorRequestHandler` (broken JSON →
  400 "Invalid JSON", else `console.error(err)` + 500 "Internal server
  error"), mounted last in `app.ts`. Lesson: narrowing `unknown` step by
  step. Claude checked the 500 path on a copy of the committed code
  (2026-10-30): with the database stopped, login and `/me` answer 500
  JSON, `/api/health` 503, the server stays up and logs ECONNREFUSED, and
  everything works again once the database is back.
- **Postman** (2026-10-30, `4a1e6d6`): `postman/it-live-lms.postman_collection.json`
  and `postman/local.postman_environment.json` in the repo; the same
  collection and environment in the user's Postman cloud (menTalabaman
  workspace, ids in CLAUDE.md). Folders the Postman app writes when it
  links this folder (`postman/postman/`, `postman/.postman/`) are
  gitignored. Every new endpoint gets a request with tests, and the cloud
  copy is updated after the repo file.
- **3d. Logout: done** (2026-10-30, `888410e`).
  The user's code matches the plan below, typecheck clean. Claude added
  "Logout" and "Me after logout → 401" at the **end** of the Auth folder
  (cookie-less requests before them don't care about order) in the repo
  file and in the cloud copy (`createCollectionRequest` into folder
  `75b80d4d-303c-42ad-99b0-05967bbf9661`). Full run on a copy of the
  user's code: 12 requests, 24 assertions, 0 failed. The cloud Auth folder
  also has the user's own test-less "Logout" (id
  `97473ca5-a5d5-4a28-b3be-24dd18b14499`), a duplicate; asked before
  deleting it. README API table has the logout row.
- (3d plan, as given) Tested on a copy 2026-10-30: controller
  `logout(_req, res)` calls `res.clearCookie("token", { httpOnly: true,
sameSite: "lax", secure: NODE_ENV === "production" })` (same options as
  when it was set; no `maxAge`, Express 5 ignores it there) and answers
  `res.status(204).end()`; route `router.post("/logout", logout)` with
  **no** `requireAuth` (logging out twice or while logged out is
  harmless, still 204). Verified: `Set-Cookie: token=; Expires=Thu, 01 Jan
1970 ...; HttpOnly; SameSite=Lax`, then `/me` 401. Postman additions
  tested with the CLI (12 requests, 24 assertions, 0 failed): in Auth,
  after "Me (logged in)", add "Logout" (204, `pm.cookies.has("token")`
  false) and "Me after logout → 401". Claude adds them to the repo file
  and the cloud copy once the user's logout is in. Teach the limit of
  stateless JWTs: a copied token stays valid until it expires; real
  revocation needs a server-side list (later, if ever).
- `requireRole("admin")` moves to step 4, where the first admin-only route
  (the users list) needs it.
- 3e. Client: React Router, login page, protected admin area.

Small things for later: lowercase emails before saving and looking them
up (`Admin@x.com` vs `admin@x.com`); the controller and schema still use
`import z from "zod"` (works; zod's docs use `import { z } from "zod"`).
Testing tool: curl in Git Bash (in Windows PowerShell 5.1, `curl` is an
alias of Invoke-WebRequest).

## Roadmap

Status: done / in progress / next / later

1. [done] Database diagram
2. [done] Project setup: git + GitHub, Docker Postgres, Express +
   TypeScript server connected to the database, React + Vite + TypeScript
   client connected through a proxy, Prettier
3. [done] Login and roles (admin, mentor, assistant, student); React login page and role guard done 2026-11-26
4. [done] Admin dashboard: backend API 2026-11-23 (exam 2026-11-24), React screens 2026-11-26 (stats, users, courses, categories and levels)
5. [next] **First deploy** (Dockerfile, production build and demo data ready 2026-11-26; hosting not chosen yet)
6. [later] Admin manages courses → sections → lessons → materials (API done, screens next)
7. [in progress] Student sees their courses and lessons, with progress (API done; client: courses, lessons list, mark done; lesson page and exams next)
8. [later] Mentor side: assignments, exams, grading, results
9. [later] Extras: dashboard stats, payments, comments, certificates,
   Excel export (landing page done 2026-11-30; users Excel export done 2026-12-01)
10. [later] Hardening: indexes (with EXPLAIN ANALYZE), tests, i18n, mobile

Steps 1–7 are v1: a deployed project the user can show.

## How the project runs (as of 2026-10-29)

- Database: Docker container `it-live-lms-db` (`docker compose up -d`),
  host port 5433, user `lms`, database `it_live_lms`, password only in the
  gitignored root `.env`. The 3 files in `docs/database/` load on the
  first start with an empty volume. Query it without reading `.env`:
  `docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'`.
- Server: `server/`, `npm run dev` (tsx watch, port 4000). `src/db.ts`
  exports a default `pg` Pool from `DATABASE_URL` (fails fast if missing,
  logs idle-client errors). `GET /api/health` → 200
  `{ status: "ok", database: "ok" }` or 503 `database: "unreachable"`.
  Env from `server/.env` via `--env-file-if-exists`.
- Client: `client/`, `npm run dev` (Vite, port 5173). Vite proxies `/api`
  to port 4000. `App.tsx` shows the health status with loading and error
  states. ESLint via `npm run lint`.
- Formatting: Prettier from the repo root (`npm run format`), format on
  save in VS Code.

## Decisions

- Admin side first. Work feature by feature (tables → API → screen).
- **TypeScript** on server and client (2026-10-26). The user had never
  used it: introduce only the types each step needs, explained when they
  first appear.
- **Docker for the database only during development** (2026-10-26). The
  server and client run natively with `npm run dev`. Dockerfiles for them
  come with the first deploy.
- **Plain `pg`, no ORM** (2026-10-26): hand-written, parameterized SQL.
  The SQL files are the schema's source of truth (with triggers), and the
  user wants real SQL skill. Revisit only if it starts to hurt.
  Migrations get introduced the first time the schema changes.
- **First deploy after step 4** (user's choice, 2026-10-29): once login
  and the admin users list exist, so the live link shows something real.
- **Login with phone + password** (2026-11-21, from the Figma login
  screen; replaces the email + password decision from 2026-10-24). OTP
  by SMS comes later. `users.email` and `users.phone` are both still
  nullable in the schema.
- Online-only school: no cash payments. A student can enroll in a course
  only once.
- The mentor list's show-password "eye" won't be built; it becomes a
  reset-password action when we reach that screen.
- No Notion build journal for this project (user decided 2026-10-24).
  Don't suggest it again unless they bring it up.
- **Client stack confirmed 2026-11-26:** React Router, TanStack Query,
  react-hook-form + zod, Tailwind + shadcn/ui (Radix). TanStack Table not
  needed yet (plain shadcn table). Still to confirm later: i18next,
  S3-compatible file storage, VPS with Nginx and HTTPS.
- **Client UI text in English** (2026-11-26, Claude's call for the
  portfolio audience: Upwork and foreign clients; the Figma is in Uzbek).
  i18next can add Uzbek later. Tell the user; change if they disagree.
- No revenue card on the dashboard until payments exist (it would always
  show 0). The stats API still returns revenue.
- Client filters (search, role, page) live in component state, not the
  URL.

## Open questions (the user will clarify)

1. ~~Mentors per course: one or two?~~ Solved 2026-11-24 with the
   `course_mentors` table: any number.
2. Do exams belong to a lesson or a section? `exams.lesson_id` for now.

## Database notes

- 19 tables in `docs/database/`: `drawsql-1-users-courses-payments.sql`
  (9 tables, incl. `course_mentors`), `drawsql-2-course-content.sql` (10 tables, plus
  `CREATE TABLE IF NOT EXISTS` copies of users and courses so drawsql can
  draw its arrows), and `setup-timezone-and-triggers.sql` (Asia/Tashkent
  time zone and 17 `updated_at` triggers; not for drawsql). Changes to a
  database that already has data go in `docs/database/migrations/NNN-*.sql`
  (idempotent, in a transaction, with the run command in the header),
  AND in the main files for fresh installs.
- The repo SQL files are the source of truth; drawsql is only for viewing
  (its export drops ON DELETE rules).
- Conventions (the user's choices): `SERIAL PRIMARY KEY`, INTEGER only,
  TIMESTAMPTZ, money as NUMERIC(12,2), `password_hash`, ON DELETE rules on
  every foreign key (CASCADE for the content tree, RESTRICT for payments).
- Not in v1: comments with replies, homework submissions + grading, Q&A,
  ratings, notifications, course assistants.

## Done

- 2026-11-26: demo-data seed, production build served by Express,
  Dockerfile.

- 2026-11-26: React client MVP: login + role guard, admin dashboard,
  users, courses, categories and levels, mentor and student courses,
  root `npm run dev`, README screenshots, how-it-works §12.

- 2026-10-24: Analyzed the Figma design and agreed on the roadmap.
- 2026-10-24: Reviewed the user's first database diagram (15 tables);
  wrote v2, then v3 with the user's conventions. Step 1 done.
- 2026-10-26: git + `.gitattributes` (LF), README, public GitHub repo
  https://github.com/KomilovIslombek/it-live-lms. Ask before every push.
- 2026-10-26: WSL 2 + Docker Desktop installed; Postgres 18 in Docker with
  the schema loaded (`be117e5`).
- 2026-10-26: Express + TypeScript server with `/health` (`53648ff`).
- 2026-10-26: React + Vite + TypeScript client (`8eb03b6`), connected to
  the server through the Vite proxy with loading/error states
  (`30c6b1b`).
- 2026-10-26: Prettier at the repo root, format on save (`5e5fedb`).
- 2026-10-26: Server connected to PostgreSQL with `pg`; `/api/health`
  checks the database (`77cc235`). Step 2 done (deploy moved to step 5).
