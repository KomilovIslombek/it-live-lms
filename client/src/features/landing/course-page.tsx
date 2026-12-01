import { useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  ChevronDown,
  Layers,
  Lock,
  Play,
  Users,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { CourseCard, MentorAvatar, Price } from "./course-card";
import { chipColor } from "./course-format";
import {
  usePublicCourse,
  usePublicCourses,
  type PublicCourseDetails,
} from "./landing-api";
import { useLandingText, type LandingText } from "./landing-text";
import { gsap, MOTION_OK, useGSAP } from "./motion";
import { PublicLayout } from "./public-layout";

function readId(value: string | undefined) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

const LEAD_LENGTH = 220;

const primaryLink =
  "inline-flex h-12 w-full items-center justify-center rounded-lg bg-(--l-blue) px-6 text-[15px] font-medium text-white transition-[background-color,scale] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.98]";

function Curriculum({
  course,
  text,
}: {
  course: PublicCourseDetails;
  text: LandingText;
}) {
  const [open, setOpen] = useState<Set<number>>(
    () => new Set(course.sections.slice(0, 1).map((section) => section.id)),
  );

  const toggle = (id: number) => {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (course.sections.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-(--l-line) p-6 text-(--l-text)">
        {text.curriculumEmpty}
      </p>
    );
  }

  return (
    <ul className="overflow-hidden rounded-xl bg-(--l-surface) shadow-(--l-shadow)">
      {course.sections.map((section) => {
        const expanded = open.has(section.id);
        const panelId = `section-${section.id}`;
        return (
          <li
            key={section.id}
            className="border-b border-(--l-line) last:border-b-0"
          >
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(section.id)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-(--l-soft) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--l-blue)"
              >
                <span className="flex-1 font-semibold text-(--l-ink)">
                  {section.title}
                </span>
                <span className="shrink-0 text-sm text-(--l-faint)">
                  {section.lessons.length} {text.lessons}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-(--l-faint) transition-transform duration-200",
                    expanded && "rotate-180",
                  )}
                  aria-hidden
                />
              </button>
            </h3>
            <div
              id={panelId}
              className={cn(
                "grid transition-[grid-template-rows] duration-250 ease-out motion-reduce:transition-none",
                expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
              inert={!expanded}
            >
              <ol className="min-h-0 overflow-hidden">
                {section.lessons.length === 0 && (
                  <li className="px-5 pb-4 text-sm text-(--l-faint)">
                    {text.curriculumEmpty}
                  </li>
                )}
                {section.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex items-center gap-3 px-5 py-2.5 last:pb-5"
                  >
                    <span
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-(--l-soft) text-(--l-faint)"
                      title={text.lessonLocked}
                    >
                      <Lock className="size-3.5" aria-hidden />
                      <span className="sr-only">{text.lessonLocked}</span>
                    </span>
                    <span className="text-[15px] text-(--l-text)">
                      {lesson.title}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function SimilarCourses({
  course,
  text,
}: {
  course: PublicCourseDetails;
  text: LandingText;
}) {
  const { data } = usePublicCourses(course.category_id, 4);
  const others = (data?.courses ?? [])
    .filter((item) => item.id !== course.id)
    .slice(0, 3);
  if (others.length === 0) return null;
  return (
    <section className="border-t border-(--l-line) py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em] text-(--l-ink) lg:text-[32px]">
            {text.similarTitle}
          </h2>
          <Link
            to={`/courses?category=${course.category_id}`}
            className="text-[15px] font-medium text-(--l-blue) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue)"
          >
            {text.showAll}
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((item) => (
            <CourseCard key={item.id} course={item} text={text} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CourseView({
  course,
  text,
}: {
  course: PublicCourseDetails;
  text: LandingText;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from("[data-course-hero] > *", {
            y: 22,
            autoAlpha: 0,
            duration: 0.9,
            stagger: 0.07,
          })
          .from(
            "[data-course-card-panel]",
            { y: 36, autoAlpha: 0, duration: 1 },
            0.15,
          );
      });
    },
    { scope: root, dependencies: [course.id], revertOnUpdate: true },
  );

  const meta = [
    { icon: BarChart3, label: `${text.levelLabel}: ${course.level}` },
    { icon: Layers, label: `${course.sections.length} ${text.sectionsCount}` },
    { icon: BookOpen, label: `${course.lessons_count} ${text.lessons}` },
    { icon: Users, label: `${course.students_count} ${text.students}` },
  ];

  return (
    <>
      <div
        ref={root}
        className="mx-auto grid max-w-[1280px] gap-x-12 px-5 md:px-8 lg:grid-cols-[minmax(0,1fr)_380px]"
      >
        <div
          data-course-hero
          className="relative isolate py-10 text-white before:absolute before:inset-y-0 before:-right-[100vw] before:-left-[100vw] before:-z-10 before:bg-(--l-band) lg:col-start-1 lg:row-start-1 lg:py-14"
        >
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {text.backToCourses}
          </Link>
          <p className="mt-6">
            <Link
              to={`/courses?category=${course.category_id}`}
              className="inline-flex rounded-full px-3 py-1 text-xs font-medium text-white ring-1 ring-white/30 transition-[filter] hover:brightness-110"
              style={{ backgroundColor: chipColor(course.category_id) }}
            >
              {course.category}
            </Link>
          </p>
          <h1 className="mt-4 max-w-[22ch] text-[34px] leading-[1.12] font-bold tracking-[-0.025em] text-balance sm:text-[42px] lg:text-[52px]">
            {course.title}
          </h1>
          <p className="mt-4 line-clamp-3 max-w-[60ch] text-[17px] leading-relaxed text-white/90">
            {course.description}
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
            {meta.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2">
                <Icon className="size-4" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <aside className="relative z-10 pt-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-14">
          <div className="space-y-5 lg:sticky lg:top-24">
            <div
              data-course-card-panel
              className="overflow-hidden rounded-xl bg-(--l-surface) p-3 shadow-[0_24px_60px_-20px_rgba(16,24,40,0.35)] ring-1 ring-(--l-line)"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-(--l-soft)">
                <img
                  src={course.banner}
                  alt=""
                  className="size-full object-cover"
                />
                {course.intro_video && (
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    className="group absolute inset-0 grid place-items-center bg-black/25 text-white transition-colors hover:bg-black/35 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                  >
                    <span className="flex flex-col items-center gap-2">
                      <span className="grid size-14 place-items-center rounded-full bg-white text-[#101828] shadow-lg transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                        <Play
                          className="ml-0.5 size-6 fill-current"
                          aria-hidden
                        />
                      </span>
                      <span className="text-sm font-medium">
                        {text.introVideo}
                      </span>
                    </span>
                  </button>
                )}
              </div>
              <div className="px-2 pt-4 pb-2">
                <p className="text-[13px] text-(--l-faint)">
                  {text.coursePrice}
                </p>
                <Price
                  price={course.price}
                  text={text}
                  className="mt-0.5 text-[28px] font-bold tracking-tight text-(--l-ink)"
                />
                <Link to="/login" className={cn(primaryLink, "mt-4")}>
                  {text.startCta}
                </Link>
                <p className="mt-3 text-[13px] leading-relaxed text-(--l-faint)">
                  {text.startNote}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-(--l-surface) p-5 shadow-(--l-shadow)">
              <h2 className="text-sm font-semibold text-(--l-faint)">
                {text.courseMentors}
              </h2>
              {course.mentors.length === 0 ? (
                <p className="mt-3 text-[15px] text-(--l-text)">
                  {text.noMentor}
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {course.mentors.map((mentor) => (
                    <li key={mentor.id} className="flex items-center gap-3">
                      <MentorAvatar
                        mentor={mentor}
                        className="size-12 text-sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-(--l-ink)">
                          {mentor.full_name}
                        </p>
                        <p className="truncate text-sm text-(--l-text)">
                          {mentor.job ?? text.mentorFallbackJob}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>

        <div className="space-y-12 py-10 lg:col-start-1 lg:row-start-2 lg:py-12">
          <section aria-labelledby="curriculum-title">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="curriculum-title"
                className="text-[24px] font-bold tracking-[-0.02em] text-(--l-ink) lg:text-[28px]"
              >
                {text.curriculumTitle}
              </h2>
              <p className="text-sm text-(--l-faint)">
                {course.sections.length} {text.sectionsCount} ·{" "}
                {course.lessons_count} {text.lessons}
              </p>
            </div>
            <div className="mt-5">
              <Curriculum key={course.id} course={course} text={text} />
            </div>
          </section>

          {course.description.length > LEAD_LENGTH && (
            <section aria-labelledby="about-course-title">
              <h2
                id="about-course-title"
                className="text-[24px] font-bold tracking-[-0.02em] text-(--l-ink) lg:text-[28px]"
              >
                {text.aboutCourse}
              </h2>
              <p className="mt-4 max-w-[70ch] text-base leading-[1.7] whitespace-pre-line text-(--l-text)">
                {course.description}
              </p>
            </section>
          )}
        </div>
      </div>

      <SimilarCourses course={course} text={text} />

      {course.intro_video && (
        <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
          <DialogContent className="max-w-[min(960px,calc(100vw-2rem))] gap-3 p-3 sm:max-w-[min(960px,calc(100vw-2rem))]">
            <DialogTitle className="px-1 pt-1 pr-10 text-base">
              {course.title}
            </DialogTitle>
            {videoOpen && (
              <video
                src={course.intro_video}
                controls
                autoPlay
                playsInline
                className="aspect-video w-full rounded-md bg-black"
              />
            )}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

function PageSkeleton() {
  return (
    <div className="mx-auto grid max-w-[1280px] gap-x-12 px-5 md:px-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="relative isolate space-y-4 py-14 before:absolute before:inset-y-0 before:-right-[100vw] before:-left-[100vw] before:-z-10 before:bg-(--l-band)">
        <div className="h-4 w-28 animate-pulse rounded bg-white/25" />
        <div className="h-12 w-3/4 animate-pulse rounded bg-white/25" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-white/20" />
      </div>
      <div className="pt-14 lg:row-span-2">
        <div className="aspect-[4/5] animate-pulse rounded-xl bg-(--l-soft)" />
      </div>
      <div className="space-y-3 py-12">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-14 animate-pulse rounded-lg bg-(--l-soft)"
          />
        ))}
      </div>
    </div>
  );
}

function Message({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center px-5 py-28 text-center">
      <h1 className="text-[32px] font-bold tracking-[-0.02em] text-(--l-ink)">
        {title}
      </h1>
      {body && <p className="mt-3 text-(--l-text)">{body}</p>}
      <div className="mt-8">{action}</div>
    </div>
  );
}

export default function CoursePage() {
  const text = useLandingText();
  const id = readId(useParams().courseId);
  const {
    data: course,
    isPending,
    isError,
    error,
    refetch,
  } = usePublicCourse(id);

  const notFound =
    id === null || (error instanceof ApiError && error.status === 404);

  const backLink = (
    <Link to="/courses" className={cn(primaryLink, "w-auto")}>
      {text.backToCourses}
    </Link>
  );

  let body: ReactNode;
  if (notFound) {
    body = (
      <Message
        title={text.courseNotFound}
        body={text.courseNotFoundText}
        action={backLink}
      />
    );
  } else if (isError) {
    body = (
      <Message
        title={text.courseError}
        action={
          <button
            type="button"
            onClick={() => refetch()}
            className={cn(primaryLink, "w-auto")}
          >
            {text.retry}
          </button>
        }
      />
    );
  } else if (isPending) {
    body = <PageSkeleton />;
  } else {
    body = <CourseView course={course} text={text} />;
  }

  return (
    <PublicLayout
      title={
        course?.title ?? (notFound ? text.courseNotFound : text.catalogTitle)
      }
      ready={!isPending || notFound}
    >
      {body}
    </PublicLayout>
  );
}
