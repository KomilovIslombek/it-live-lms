import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CardSkeleton, CourseCard } from "./course-card";
import {
  CATALOG_PAGE_SIZE,
  useCatalogCourses,
  usePublicCategories,
  usePublicLevels,
} from "./landing-api";
import { useLandingText } from "./landing-text";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "./motion";
import { PublicLayout } from "./public-layout";

function readId(value: string | null) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const SEARCH_DELAY = 300;

export default function CatalogPage() {
  const text = useLandingText();
  const root = useRef<HTMLElement>(null);
  const [params, setParams] = useSearchParams();
  const categoryId = readId(params.get("category"));
  const levelId = readId(params.get("level"));
  const search = (params.get("q") ?? "").trim();
  const [query, setQuery] = useState(search);
  const timer = useRef<number | undefined>(undefined);

  const { data: categories = [] } = usePublicCategories();
  const { data: levels = [] } = usePublicLevels();
  const {
    data,
    isPending,
    isError,
    refetch,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useCatalogCourses({ categoryId, levelId, search });

  const courses = data?.pages.flatMap((page) => page.courses) ?? [];
  const total = data?.pages[0]?.total ?? 0;
  const filtered = categoryId !== null || levelId !== null || search !== "";
  const listKey = courses.map((course) => course.id).join(",");

  const update = (key: string, value: string | null) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  };

  const onQuery = (value: string) => {
    setQuery(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => update("q", value.trim() || null),
      SEARCH_DELAY,
    );
  };

  const clearAll = () => {
    window.clearTimeout(timer.current);
    setQuery("");
    setParams(new URLSearchParams(), { replace: true });
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-catalog-head] > *", {
          y: 20,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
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
        const cards = gsap.utils
          .toArray<HTMLElement>("[data-course-card]")
          .filter((card) => !card.dataset.shown);
        cards.forEach((card) => {
          card.dataset.shown = "true";
        });
        gsap.set(cards, { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch(cards, {
          start: "top 95%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.07,
              ease: "power3.out",
              overwrite: true,
            }),
        });
      });
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [listKey] },
  );

  const chips: { id: number | null; title: string }[] = [
    { id: null, title: text.allCategories },
    ...categories.map(({ id, title }) => ({ id, title })),
  ];

  const field =
    "h-12 w-full rounded-lg border border-(--l-line) bg-(--l-surface) text-[15px] text-(--l-ink) transition-[border-color,box-shadow] duration-150 placeholder:text-(--l-faint) hover:border-(--l-faint) focus:border-(--l-blue) focus:ring-3 focus:ring-(--l-blue)/20 focus:outline-none";

  return (
    <PublicLayout title={text.catalogTitle}>
      <section ref={root} className="pt-10 pb-20 lg:pt-14 lg:pb-24">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div data-catalog-head>
            <h1 className="text-[36px] leading-tight font-bold tracking-[-0.025em] text-(--l-ink) lg:text-[48px]">
              {text.catalogTitle}
            </h1>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-(--l-text) lg:text-lg">
              {text.catalogText}
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1 sm:max-w-[420px]">
              <span className="sr-only">{text.searchLabel}</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-(--l-faint)"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(event) => onQuery(event.target.value)}
                placeholder={text.searchPlaceholder}
                maxLength={100}
                className={cn(
                  field,
                  "pr-11 pl-11 [&::-webkit-search-cancel-button]:hidden",
                )}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQuery("")}
                  aria-label={text.clearSearch}
                  className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-(--l-faint) hover:bg-(--l-soft) hover:text-(--l-ink) focus-visible:outline-2 focus-visible:outline-(--l-blue)"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <label className="relative sm:w-[220px]">
              <span className="sr-only">{text.levelLabel}</span>
              <select
                value={levelId ?? ""}
                onChange={(event) =>
                  update("level", event.target.value || null)
                }
                className={cn(field, "appearance-none pr-10 pl-4")}
              >
                <option value="">{text.allLevels}</option>
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-(--l-faint)"
                aria-hidden
              />
            </label>
            {!isPending && !isError && (
              <p
                className="text-sm text-(--l-faint) sm:ml-auto"
                aria-live="polite"
              >
                {text.foundCount.replace("{count}", String(total))}
              </p>
            )}
          </div>

          <div
            className="landing-scroll-x -mx-5 mt-5 flex gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0"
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
                  onClick={() =>
                    update("category", chip.id ? String(chip.id) : null)
                  }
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
              isFetching && !isFetchingNextPage && !isPending && "opacity-60",
            )}
            aria-busy={isFetching}
          >
            {isPending &&
              Array.from({ length: 6 }, (_, index) => (
                <CardSkeleton key={index} />
              ))}
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} text={text} />
            ))}
            {isFetchingNextPage &&
              Array.from(
                {
                  length: Math.min(CATALOG_PAGE_SIZE, total - courses.length),
                },
                (_, index) => <CardSkeleton key={`more-${index}`} />,
              )}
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
            <div className="mt-8 rounded-xl border border-dashed border-(--l-line) p-10 text-center">
              <p className="text-(--l-text)">
                {filtered ? text.catalogEmpty : text.coursesEmpty}
              </p>
              {filtered && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-4 h-10 rounded-lg border border-(--l-blue) px-5 text-sm font-medium text-(--l-blue) transition-colors hover:bg-(--l-blue)/8"
                >
                  {text.resetFilters}
                </button>
              )}
            </div>
          )}

          {hasNextPage && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="h-11 rounded-lg bg-(--l-blue) px-6 text-[15px] font-medium text-white transition-[background-color,scale,opacity] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97] disabled:opacity-60"
              >
                {text.loadMore}
              </button>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
