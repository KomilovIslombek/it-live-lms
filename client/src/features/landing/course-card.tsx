import { Link } from "react-router";
import { BookOpen, Users } from "lucide-react";
import { initials } from "@/lib/format";
import type { PublicCourse, PublicMentor } from "./landing-api";
import { chipColor, formatSum } from "./course-format";
import type { LandingText } from "./landing-text";

export function Price({
  price,
  text,
  className,
}: {
  price: string;
  text: LandingText;
  className?: string;
}) {
  return (
    <p className={className}>
      {formatSum(price, text)}
      {Number(price) > 0 && (
        <span className="ml-1 text-[0.7em] font-semibold uppercase">uzs</span>
      )}
    </p>
  );
}

export function MentorAvatar({
  mentor,
  className,
}: {
  mentor: PublicMentor | null;
  className: string;
}) {
  if (mentor?.profile_img) {
    return (
      <img
        src={mentor.profile_img}
        alt=""
        loading="lazy"
        className={`${className} rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      className={`${className} grid shrink-0 place-items-center rounded-full bg-(--l-soft) font-semibold text-(--l-text)`}
    >
      {mentor ? initials(mentor.full_name) : "?"}
    </span>
  );
}

export function CourseCard({
  course,
  text,
}: {
  course: PublicCourse;
  text: LandingText;
}) {
  return (
    <article
      data-course-card
      className="group relative flex flex-col overflow-hidden rounded-xl bg-(--l-surface) shadow-(--l-shadow) transition-shadow duration-200 focus-within:ring-2 focus-within:ring-(--l-blue)"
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
          style={{ backgroundColor: chipColor(course.category_id) }}
        >
          {course.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2.5">
          <MentorAvatar mentor={course.mentor} className="size-7 text-[11px]" />
          <span className="truncate text-sm font-semibold text-(--l-ink)">
            {course.mentor ? course.mentor.full_name : text.noMentor}
          </span>
        </div>
        <h3 className="mt-4 text-lg leading-snug font-semibold text-(--l-ink)">
          <Link
            to={`/courses/${course.id}`}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {course.title}
          </Link>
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
          <Price
            price={course.price}
            text={text}
            className="mt-0.5 text-xl font-bold tracking-tight text-(--l-ink)"
          />
        </div>
      </div>
    </article>
  );
}

export function CardSkeleton() {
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
