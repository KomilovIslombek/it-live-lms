import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";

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
  level_id: number;
  level: string;
  students_count: number;
  lessons_count: number;
  mentor: PublicMentor | null;
}

export interface PublicCourseDetails extends Omit<PublicCourse, "mentor"> {
  intro_video: string | null;
  created_at: string;
  mentors: PublicMentor[];
  sections: {
    id: number;
    title: string;
    lessons: { id: number; title: string }[];
  }[];
}

export interface PublicCategory {
  id: number;
  title: string;
  slug: string;
  courses_count: number;
}

export interface PublicLevel {
  id: number;
  title: string;
  courses_count: number;
}

export interface PublicStats {
  courses: number;
  categories: number;
  mentors: number;
  students: number;
  lessons: number;
}

interface CoursesPage {
  courses: PublicCourse[];
  total: number;
  page: number;
  limit: number;
}

export function usePublicCourses(categoryId: number | null, limit: number) {
  return useQuery({
    queryKey: ["public", "courses", categoryId, limit],
    queryFn: () =>
      api<CoursesPage>("/public/courses", {
        query: { category_id: categoryId, limit },
      }),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export interface CatalogFilters {
  categoryId: number | null;
  levelId: number | null;
  search: string;
}

export const CATALOG_PAGE_SIZE = 9;

export function useCatalogCourses({
  categoryId,
  levelId,
  search,
}: CatalogFilters) {
  return useInfiniteQuery({
    queryKey: ["public", "catalog", categoryId, levelId, search],
    queryFn: ({ pageParam }) =>
      api<CoursesPage>("/public/courses", {
        query: {
          category_id: categoryId,
          level_id: levelId,
          search: search || null,
          page: pageParam,
          limit: CATALOG_PAGE_SIZE,
        },
      }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page * last.limit < last.total ? last.page + 1 : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function usePublicCourse(id: number | null) {
  return useQuery({
    queryKey: ["public", "course", id],
    queryFn: () =>
      api<{ course: PublicCourseDetails }>(`/public/courses/${id}`).then(
        (data) => data.course,
      ),
    enabled: id !== null,
    staleTime: 60_000,
    retry: (count, error) =>
      count < 2 && !(error instanceof ApiError && error.status === 404),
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

export function usePublicLevels() {
  return useQuery({
    queryKey: ["public", "levels"],
    queryFn: () =>
      api<{ levels: PublicLevel[] }>("/public/levels").then(
        (data) => data.levels,
      ),
    staleTime: 5 * 60_000,
  });
}

export function usePublicStats() {
  return useQuery({
    queryKey: ["public", "stats"],
    queryFn: () =>
      api<{ stats: PublicStats }>("/public/stats").then((data) => data.stats),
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
