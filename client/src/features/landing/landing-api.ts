import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface PublicMentor {
  id: number;
  full_name: string;
  job: string | null;
  profile_img: string | null;
}

export interface PublicCourse {
  id: number;
  title: string;
  description: string;
  price: string;
  banner: string;
  category_id: number;
  category: string;
  level: string;
  students_count: number;
  lessons_count: number;
  mentor: PublicMentor | null;
}

export interface PublicCategory {
  id: number;
  title: string;
  slug: string;
  courses_count: number;
}

export function usePublicCourses(categoryId: number | null, limit: number) {
  return useQuery({
    queryKey: ["public", "courses", categoryId, limit],
    queryFn: () =>
      api<{ courses: PublicCourse[]; total: number }>("/public/courses", {
        query: { category_id: categoryId, limit },
      }),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function usePublicCategories() {
  return useQuery({
    queryKey: ["public", "categories"],
    queryFn: () =>
      api<{ categories: PublicCategory[] }>("/public/categories").then(
        (data) => data.categories,
      ),
    staleTime: 5 * 60_000,
  });
}

export function usePublicMentors() {
  return useQuery({
    queryKey: ["public", "mentors"],
    queryFn: () =>
      api<{ mentors: PublicMentor[] }>("/public/mentors", {
        query: { limit: 12 },
      }).then((data) => data.mentors),
    staleTime: 5 * 60_000,
  });
}
