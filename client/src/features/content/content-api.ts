import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useMe } from "@/features/auth/auth-api";

export interface StoredFile {
  id: number;
  file_name: string;
  file_path: string;
  mime_type: string | null;
  file_size: number | null;
}

export interface Section {
  id: number;
  course_id: number;
  title: string;
  position: number;
  lessons_count: number;
}

export interface Lesson {
  id: number;
  section_id: number;
  course_id: number;
  title: string;
  description: string;
  video_url: string | null;
  position: number;
  materials_count: number;
}

export interface Material {
  id: number;
  lesson_id: number;
  description: string;
  files: StoredFile[];
}

export interface Exercise {
  id: number;
  lesson_id: number;
  title: string;
  files: StoredFile[];
}

export interface Exam {
  id: number;
  lesson_id: number;
  title: string;
  pass_percent: number;
  questions_count: number;
  attempts_count: number;
}

export type Letter = "a" | "b" | "c" | "d";

export interface Question {
  id: number;
  exam_id: number;
  question: string;
  answer_a: string;
  answer_b: string;
  answer_c: string;
  answer_d: string;
  correct_answer: Letter;
  position: number;
}

export interface CourseInfo {
  id: number;
  title: string;
  banner: string;
  category: string;
  level: string;
  status: boolean;
}

export interface CourseStudent {
  user_id: number;
  full_name: string;
  phone: string | null;
  enrolled_at: string;
  lessons_done: number;
  lessons_total: number;
  progress_percent: number;
}

export interface CourseMentor {
  user_id: number;
  full_name: string;
  phone: string | null;
}

export type SubmissionStatus = "pending" | "accepted" | "rejected";

export interface Submission {
  id: number;
  exercise_id: number;
  exercise: string;
  lesson_id: number;
  lesson: string;
  course_id: number;
  course: string;
  user_id: number;
  student: string;
  answer: string | null;
  status: SubmissionStatus;
  score: number | null;
  feedback: string | null;
  grader: string | null;
  graded_at: string | null;
  files: StoredFile[];
  created_at: string;
}

export interface Attempt {
  id: number;
  exam: string;
  lesson: string;
  student: string;
  correct_count: number;
  wrong_count: number;
  score_percent: number;
  passed: boolean;
  finished_at: string | null;
}

export function useBase() {
  const { data: user } = useMe();
  return user?.role === "mentor" ? "/mentor" : "/admin";
}

const keys = {
  all: ["content"] as const,
  course: (id: number) => ["content", "course", id] as const,
  sections: (courseId: number) => ["content", "sections", courseId] as const,
  section: (id: number) => ["content", "section", id] as const,
  lessons: (sectionId: number) => ["content", "lessons", sectionId] as const,
  lesson: (id: number) => ["content", "lesson", id] as const,
  materials: (lessonId: number) => ["content", "materials", lessonId] as const,
  exercises: (lessonId: number) => ["content", "exercises", lessonId] as const,
  exams: (lessonId: number) => ["content", "exams", lessonId] as const,
  questions: (examId: number) => ["content", "questions", examId] as const,
  students: (courseId: number) => ["content", "students", courseId] as const,
  mentors: (courseId: number) => ["content", "mentors", courseId] as const,
  submissions: (courseId: number, status?: string) =>
    ["content", "submissions", courseId, status ?? "all"] as const,
  results: (courseId: number) => ["content", "results", courseId] as const,
};

export function useCourseInfo(courseId: number) {
  const base = useBase();
  return useQuery({
    queryKey: [...keys.course(courseId), base],
    queryFn: () =>
      api<{ course: CourseInfo }>(`${base}/courses/${courseId}`).then(
        (r) => r.course,
      ),
    enabled: courseId > 0,
  });
}

export function useSections(courseId: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.sections(courseId),
    queryFn: () =>
      api<{ sections: Section[] }>(`${base}/courses/${courseId}/sections`).then(
        (r) => r.sections,
      ),
  });
}

export function useSection(id: number) {
  const base = useBase();
  return useQuery({
    enabled: id > 0,
    queryKey: keys.section(id),
    queryFn: () =>
      api<{ section: Section }>(`${base}/sections/${id}`).then(
        (r) => r.section,
      ),
  });
}

export function useLessons(sectionId: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.lessons(sectionId),
    queryFn: () =>
      api<{ lessons: Lesson[] }>(`${base}/sections/${sectionId}/lessons`).then(
        (r) => r.lessons,
      ),
  });
}

export function useLesson(id: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.lesson(id),
    queryFn: () =>
      api<{ lesson: Lesson }>(`${base}/lessons/${id}`).then((r) => r.lesson),
  });
}

export function useMaterials(lessonId: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.materials(lessonId),
    queryFn: () =>
      api<{ materials: Material[] }>(
        `${base}/lessons/${lessonId}/materials`,
      ).then((r) => r.materials),
  });
}

export function useExercises(lessonId: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.exercises(lessonId),
    queryFn: () =>
      api<{ exercises: Exercise[] }>(
        `${base}/lessons/${lessonId}/exercises`,
      ).then((r) => r.exercises),
  });
}

export function useExams(lessonId: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.exams(lessonId),
    queryFn: () =>
      api<{ exams: Exam[] }>(`${base}/lessons/${lessonId}/exams`).then(
        (r) => r.exams,
      ),
  });
}

export function useQuestions(examId: number | null) {
  const base = useBase();
  return useQuery({
    queryKey: keys.questions(examId ?? 0),
    queryFn: () =>
      api<{ questions: Question[] }>(`${base}/exams/${examId}/questions`).then(
        (r) => r.questions,
      ),
    enabled: examId !== null,
  });
}

export function useCourseStudents(courseId: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.students(courseId),
    queryFn: () =>
      api<{ students: CourseStudent[] }>(
        `${base}/courses/${courseId}/students`,
      ).then((r) => r.students),
  });
}

export function useCourseMentors(courseId: number, enabled: boolean) {
  return useQuery({
    queryKey: keys.mentors(courseId),
    queryFn: () =>
      api<{ mentors: CourseMentor[] }>(
        `/admin/courses/${courseId}/mentors`,
      ).then((r) => r.mentors),
    enabled,
  });
}

export function useSubmissions(courseId: number, status?: SubmissionStatus) {
  const base = useBase();
  return useQuery({
    queryKey: keys.submissions(courseId, status),
    queryFn: () =>
      api<{ submissions: Submission[] }>(
        `${base}/courses/${courseId}/submissions`,
        { query: { status } },
      ).then((r) => r.submissions),
  });
}

export function useResults(courseId: number) {
  const base = useBase();
  return useQuery({
    queryKey: keys.results(courseId),
    queryFn: () =>
      api<{ results: Attempt[] }>(`${base}/courses/${courseId}/results`).then(
        (r) => r.results,
      ),
  });
}

type Method = "POST" | "PATCH" | "DELETE";

export function useContentMutation<TVars>(
  toRequest: (vars: TVars) => { method: Method; path: string; body?: unknown },
) {
  const base = useBase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: TVars) => {
      const { method, path, body } = toRequest(vars);
      return api<unknown>(`${path.startsWith("/admin") ? "" : base}${path}`, {
        method,
        body,
      });
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: keys.all }),
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["mentor"] }),
      ]),
  });
}
