import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useBase } from "@/features/content/content-api";

export interface LessonQuestion {
  id: number;
  lesson_id: number;
  lesson: string;
  course_id: number;
  course: string;
  user_id: number;
  student: string;
  student_img: string | null;
  question: string;
  answer: string | null;
  answered_by: number | null;
  answerer: string | null;
  answerer_img: string | null;
  answered_at: string | null;
  created_at: string;
}

export type QuestionFilter = "unanswered" | "answered" | "all";

const qaKeys = {
  all: ["qa"] as const,
  course: (courseId: number, filter: QuestionFilter) =>
    ["qa", "course", courseId, filter] as const,
  lesson: (lessonId: number) => ["qa", "lesson", lessonId] as const,
};

export function useCourseQuestions(courseId: number, filter: QuestionFilter) {
  const base = useBase();
  return useQuery({
    queryKey: [...qaKeys.course(courseId, filter), base],
    queryFn: () =>
      api<{ questions: LessonQuestion[] }>(`${base}/courses/${courseId}/qa`, {
        query: { status: filter === "all" ? undefined : filter },
      }).then((r) => r.questions),
  });
}

export function useAnswerQuestion() {
  const base = useBase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, answer }: { id: number; answer: string }) =>
      api<{ question: LessonQuestion }>(`${base}/qa/${id}`, {
        method: "PATCH",
        body: { answer },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qaKeys.all }),
  });
}

export function useDeleteQuestion(side: "staff" | "student") {
  const base = useBase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      api(`${side === "student" ? "/student" : base}/qa/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qaKeys.all }),
  });
}

export function useLessonQuestions(lessonId: number) {
  return useQuery({
    queryKey: qaKeys.lesson(lessonId),
    queryFn: () =>
      api<{ questions: LessonQuestion[] }>(
        `/student/lessons/${lessonId}/qa`,
      ).then((r) => r.questions),
  });
}

export function useAskQuestion(lessonId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (question: string) =>
      api<{ question: LessonQuestion }>(`/student/lessons/${lessonId}/qa`, {
        method: "POST",
        body: { question },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qaKeys.all }),
  });
}
