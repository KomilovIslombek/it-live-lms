import { useRef } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { CardSkeleton, CourseCard } from "./course-card";
import { usePublicCourses, type PublicCategory } from "./landing-api";
import { useLandingText } from "./landing-text";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "./motion";

const PREVIEW_LIMIT = 6;

interface CoursesSectionProps {
  categories: PublicCategory[];
  categoryId: number | null;
  onCategory: (id: number | null) => void;
}

export function CoursesSection({
  categories,
  categoryId,
  onCategory,
}: CoursesSectionProps) {
  const text = useLandingText();
  const root = useRef<HTMLElement>(null);
  const { data, isPending, isError, refetch, isFetching } = usePublicCourses(
    categoryId,
    PREVIEW_LIMIT,
  );
  const courses = data?.courses ?? [];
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

        <div className="mt-12 flex justify-center">
          <Link
            to={categoryId ? `/courses?category=${categoryId}` : "/courses"}
            className="inline-flex h-11 items-center rounded-lg bg-(--l-blue) px-6 text-[15px] font-medium text-white transition-[background-color,scale] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97]"
          >
            {text.showAll}
          </Link>
        </div>
      </div>
    </section>
  );
}
