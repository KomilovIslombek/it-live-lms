import { createBrowserRouter } from "react-router";
import { AppShell } from "@/components/app-shell";
import { NoPanelPage, NotFoundPage } from "@/components/status-pages";
import { LoginPage } from "@/features/auth/login-page";
import { HomeRedirect, RequireRole } from "@/features/auth/require-role";
import { DashboardPage } from "@/features/admin/dashboard-page";
import { UsersPage } from "@/features/admin/users-page";
import { UserPage } from "@/features/admin/user-page";
import { MyProfilePage } from "@/features/users/my-profile-page";
import { CoursesPage } from "@/features/admin/courses-page";
import { CatalogPage } from "@/features/admin/catalog-page";
import { MentorCoursesPage } from "@/features/mentor/mentor-courses-page";
import { StudentCoursesPage } from "@/features/student/student-courses-page";
import { StudentCoursePage } from "@/features/student/student-course-page";
import { CoursePage } from "@/features/content/course-page";
import { StudentLessonPage } from "@/features/student/student-lesson-page";
import { StudentExamPage } from "@/features/student/student-exam-page";
import { SectionPage } from "@/features/content/section-page";
import { LessonPage } from "@/features/content/lesson-page";
import { publicRoutes } from "@/features/landing/public-routes";

const contentRoutes = [
  { path: "courses/:courseId", element: <CoursePage /> },
  { path: "sections/:sectionId", element: <SectionPage /> },
  { path: "lessons/:lessonId", element: <LessonPage /> },
];

export const router = createBrowserRouter([
  { path: "/", element: <HomeRedirect /> },
  { path: "/login", element: <LoginPage /> },
  {
    element: <RequireRole roles={["assistant"]} />,
    children: [{ path: "/no-panel", element: <NoPanelPage /> }],
  },
  {
    element: <RequireRole roles={["admin"]} />,
    children: [
      {
        path: "/admin",
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "users", element: <UsersPage /> },
          { path: "users/:userId", element: <UserPage /> },
          {
            path: "mentors",
            element: <UsersPage key="mentor" fixedRole="mentor" />,
          },
          {
            path: "admins",
            element: <UsersPage key="admin" fixedRole="admin" />,
          },
          {
            path: "assistants",
            element: <UsersPage key="assistant" fixedRole="assistant" />,
          },
          {
            path: "students",
            element: <UsersPage key="student" fixedRole="student" />,
          },
          { path: "profile", element: <MyProfilePage /> },
          { path: "courses", element: <CoursesPage /> },
          { path: "catalog", element: <CatalogPage /> },
          ...contentRoutes,
        ],
      },
    ],
  },
  {
    element: <RequireRole roles={["mentor"]} />,
    children: [
      {
        path: "/mentor",
        element: <AppShell />,
        children: [
          { index: true, element: <MentorCoursesPage /> },
          { path: "profile", element: <MyProfilePage /> },
          ...contentRoutes,
        ],
      },
    ],
  },
  {
    element: <RequireRole roles={["student"]} />,
    children: [
      {
        path: "/student",
        element: <AppShell />,
        children: [
          { index: true, element: <StudentCoursesPage /> },
          { path: "profile", element: <MyProfilePage /> },
          { path: "courses/:courseId", element: <StudentCoursePage /> },
          { path: "lessons/:lessonId", element: <StudentLessonPage /> },
          { path: "exams/:examId", element: <StudentExamPage /> },
        ],
      },
    ],
  },
  ...publicRoutes,
  { path: "*", element: <NotFoundPage /> },
]);
