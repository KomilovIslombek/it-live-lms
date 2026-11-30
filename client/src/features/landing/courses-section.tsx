import { useRef } from "react";
import { BookOpen, Users } from "lucide-react";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  usePublicCourses,
  type PublicCategory,
  type PublicCourse,
} from "./landing-api";
import { useLandingText, type LandingText } from "./landing-text";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "./motion";

const chipColors = [
  "#22c55e",
  "#ec4899",
  "#ef4444",
  "#f59e0b",
  "#8b5cf6",
  "#0ea5e9",
];

export const PREVIEW_LIMIT = 6;
export const FULL_LIMIT = 24;

function formatSum(price: string, text: LandingText) {
  const value = Number(price);
  if (!value) return text.free;
  const whole = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return whole;
}

function MentorLine({
  course,
  text,
}: {
  course: PublicCourse;
  text: LandingText;
}) {
  const mentor = course.mentor;
  return (
    <div className="flex items-center gap-2.5">
      {mentor?.profile_img ? (
        <img
          src={mentor.profile_img}
          alt=""
          className="size-7 rounded-full object-cover"
          loading="lazy"
        />
      ) : (
        <span className="grid size-7 place-items-center rounded-full bg-(--l-soft) text-[11px] font-semibold text-(--l-text)">
          {mentor ? initials(mentor.full_name) : "?"}
        </span>
      )}
      <span className="truncate text-sm font-semibold text-(--l-ink)">
        {mentor ? mentor.full_name : text.noMentor}
      </span>
    </div>
  );
}

function CourseCard({
  course,
  text,
}: {
  course: PublicCourse;
  text: LandingText;
}) {
  const chip = chipColors[course.category_id % chipColors.length];
  const price = formatSum(course.price, text);
  const isFree = !Number(course.price);
  return (
    <article
      data-course-card
      className="group flex flex-col overflow-hidden rounded-xl bg-(--l-surface) shadow-(--l-shadow)"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-(--l-soft)">
        <img
          src={course.banner}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <span
          className="absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-medium text-white"
          style={{ backgroundColor: chip }}
        >
          {course.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <MentorLine course={course} text={text} />
        <h3 className="mt-4 text-lg leading-snug font-semibold text-(--l-ink)">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-(--l-text)">
          {course.description}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-(--l-faint)">
          <span>{course.level}</span>
          <span className="inline-flex items-center gap-1">
            <BookOpen className="size-3.5" aria-hidden />
            {course.lessons_count} {text.lessons}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" aria-hidden />
            {course.students_count} {text.students}
          </span>
        </div>
        <div className="mt-auto pt-5">
          <p className="text-[13px] text-(--l-faint)">{text.coursePrice}</p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-(--l-ink)">
            {price}
            {!isFree && (
              <span className="ml-1 text-sm font-semibold uppercase">uzs</span>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-(--l-surface) shadow-(--l-shadow)">
      <div className="aspect-[16/10] animate-pulse bg-(--l-soft)" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-1/2 animate-pulse rounded bg-(--l-soft)" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-(--l-soft)" />
        <div className="h-4 w-full animate-pulse rounded bg-(--l-soft)" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-(--l-soft)" />
      </div>
    </div>
  );
}

interface CoursesSectionProps {
  categories: PublicCategory[];
  categoryId: number | null;
  onCategory: (id: number | null) => void;
  expanded: boolean;
  onExpanded: (expanded: boolean) => void;
}

export function CoursesSection({
  categories,
  categoryId,
  onCategory,
  expanded,
  onExpanded,
}: CoursesSectionProps) {
  const text = useLandingText();
  const root = useRef<HTMLElement>(null);
  const limit = expanded ? FULL_LIMIT : PREVIEW_LIMIT;
  const { data, isPending, isError, refetch, isFetching } = usePublicCourses(
    categoryId,
    limit,
  );
  const courses = data?.courses ?? [];
  const total = data?.total ?? 0;
  const listKey = courses.map((course) => course.id).join(",");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-courses-head] > *", {
          y: 24,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-courses-head]", start: "top 85%" },
        });
      });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!listKey) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-course-card]");
        gsap.set(cards, { autoAlpha: 0, y: 32 });
        ScrollTrigger.batch(cards, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: "power3.out",
              overwrite: true,
            }),
        });
      });
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [listKey], revertOnUpdate: true },
  );

  const chips: { id: number | null; title: string }[] = [
    { id: null, title: text.allCategories },
    ...categories.map(({ id, title }) => ({ id, title })),
  ];

  return (
    <section
      ref={root}
      id="courses"
      className="scroll-mt-20 pt-12 pb-20 lg:pt-16 lg:pb-24"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div data-courses-head className="mx-auto max-w-[1180px] text-center">
          <h2 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-(--l-ink) lg:text-[44px]">
            {text.coursesTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-[68ch] text-base leading-relaxed text-(--l-text) lg:text-lg">
            {text.coursesText}
          </p>
        </div>

        <div
          className="landing-scroll-x -mx-5 mt-10 flex gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0"
          role="group"
          aria-label={text.navCourses}
        >
          {chips.map((chip) => {
            const active = chip.id === categoryId;
            return (
              <button
                key={chip.id ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => onCategory(chip.id)}
                className={cn(
                  "h-11 shrink-0 rounded-lg border px-5 text-[15px] font-medium transition-[background-color,color,border-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97]",
                  active
                    ? "border-(--l-blue) bg-(--l-blue) text-white"
                    : "border-(--l-blue)/60 bg-(--l-surface) text-(--l-blue) hover:bg-(--l-blue)/8",
                )}
              >
                {chip.title}
              </button>
            );
          })}
        </div>

        <div
          className={cn(
            "mt-8 grid gap-6 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-3",
            isFetching && !isPending && "opacity-60",
          )}
          aria-live="polite"
          aria-busy={isFetching}
        >
          {isPending &&
            Array.from({ length: 3 }, (_, index) => (
              <CardSkeleton key={index} />
            ))}
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} text={text} />
          ))}
        </div>

        {isError && (
          <div className="mt-8 rounded-xl border border-dashed border-(--l-line) p-8 text-center">
            <p className="text-(--l-text)">{text.coursesError}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 h-10 rounded-lg border border-(--l-blue) px-5 text-sm font-medium text-(--l-blue)"
            >
              {text.retry}
            </button>
          </div>
        )}

        {!isPending && !isError && courses.length === 0 && (
          <p className="mt-8 rounded-xl border border-dashed border-(--l-line) p-8 text-center text-(--l-text)">
            {text.coursesEmpty}
          </p>
        )}

        {(total > PREVIEW_LIMIT || expanded) && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => onExpanded(!expanded)}
              className="h-11 rounded-lg bg-(--l-blue) px-6 text-[15px] font-medium text-white transition-[background-color,scale] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97]"
            >
              {expanded ? text.showLess : text.showAll}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
