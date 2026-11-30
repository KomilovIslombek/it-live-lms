import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface MyCourse {
  id: number;
  title: string;
  description: string;
  banner: string;
  category: string;
  level: string;
  enrolled_at: string;
  lessons_done: number;
  lessons_total: number;
  progress_percent: number;
}

export interface MyLesson {
  id: number;
  section_id: number;
  title: string;
  video_url: string | null;
  position: number;
  completed: boolean;
}

export interface MyCourseDetails extends MyCourse {
  sections: {
    id: number;
    title: string;
    position: number;
    lessons: MyLesson[];
  }[];
}

export const studentKeys = {
  courses: ["student", "courses"] as const,
  course: (id: number) => ["student", "courses", id] as const,
};

export function useMyCourses() {
  return useQuery({
    queryKey: studentKeys.courses,
    queryFn: () =>
      api<{ courses: MyCourse[] }>("/student/courses").then((r) => r.courses),
  });
}

export function useMyCourse(id: number) {
  return useQuery({
    enabled: id > 0,
    queryKey: studentKeys.course(id),
    queryFn: () =>
      api<{ course: MyCourseDetails }>(`/student/courses/${id}`).then(
        (r) => r.course,
      ),
  });
}

export function useToggleLesson(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, done }: { lessonId: number; done: boolean }) =>
      api(`/student/lessons/${lessonId}/complete`, {
        method: done ? "POST" : "DELETE",
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: studentKeys.course(courseId),
        }),
        queryClient.invalidateQueries({
          queryKey: studentKeys.courses,
          exact: true,
        }),
      ]),
  });
}

export interface LessonFile {
  id: number;
  file_name: string;
  file_path: string;
  mime_type: string | null;
  file_size: number | null;
}

export type HomeworkStatus = "pending" | "accepted" | "rejected";

export interface MyLessonDetails {
  id: number;
  section_id: number;
  course_id: number;
  title: string;
  description: string;
  video_url: string | null;
  completed: boolean;
  materials: { id: number; description: string; files: LessonFile[] }[];
  exercises: {
    id: number;
    title: string;
    files: LessonFile[];
    last_submission: {
      id: number;
      status: HomeworkStatus;
      score: number | null;
      feedback: string | null;
      created_at: string;
    } | null;
  }[];
  exams: {
    id: number;
    title: string;
    pass_percent: number;
    questions_count: number;
    my_attempts: number;
    passed: boolean;
  }[];
}

export interface MySubmission {
  id: number;
  answer: string | null;
  status: HomeworkStatus;
  score: number | null;
  feedback: string | null;
  grader: string | null;
  files: LessonFile[];
  created_at: string;
}

export interface ExamForStudent {
  id: number;
  lesson_id: number;
  title: string;
  pass_percent: number;
  my_attempts: number;
  questions: {
    id: number;
    question: string;
    answer_a: string;
    answer_b: string;
    answer_c: string;
    answer_d: string;
  }[];
}

export interface AttemptResult {
  id: number;
  correct_count: number;
  wrong_count: number;
  total: number;
  score_percent: number;
  pass_percent: number;
  passed: boolean;
}

export function useMyLesson(id: number) {
  return useQuery({
    queryKey: ["student", "lesson", id],
    queryFn: () =>
      api<{ lesson: MyLessonDetails }>(`/student/lessons/${id}`).then(
        (r) => r.lesson,
      ),
  });
}

export function useMySubmissions(exerciseId: number, enabled: boolean) {
  return useQuery({
    queryKey: ["student", "submissions", exerciseId],
    queryFn: () =>
      api<{ submissions: MySubmission[] }>(
        `/student/exercises/${exerciseId}/submissions`,
      ).then((r) => r.submissions),
    enabled,
  });
}

export function useSubmitHomework(exerciseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form: FormData) =>
      api<{ submission: MySubmission }>(
        `/student/exercises/${exerciseId}/submissions`,
        { method: "POST", body: form },
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["student"] }),
  });
}

export function useExam(id: number) {
  return useQuery({
    queryKey: ["student", "exam", id],
    queryFn: () =>
      api<{ exam: ExamForStudent }>(`/student/exams/${id}`).then((r) => r.exam),
  });
}

export function useSubmitAttempt(examId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answers: { question_id: number; answer: string }[]) =>
      api<{ attempt: AttemptResult }>(`/student/exams/${examId}/attempts`, {
        method: "POST",
        body: { answers },
      }).then((r) => r.attempt),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["student"] }),
  });
}
