import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { initials } from "@/lib/format";
import { usePublicMentors, type PublicMentor } from "./landing-api";
import { useLandingText } from "./landing-text";
import { gsap, MOTION_OK, useGSAP } from "./motion";

const tints = [
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#10b981",
  "#f59e0b",
  "#0ea5e9",
];

function MentorCard({
  mentor,
  fallbackJob,
}: {
  mentor: PublicMentor;
  fallbackJob: string;
}) {
  const tint = tints[mentor.id % tints.length];
  return (
    <li
      data-mentor-card
      className="group relative aspect-[4/5] w-[260px] shrink-0 snap-start overflow-hidden rounded-xl bg-(--l-soft) sm:w-[300px] lg:w-[320px]"
    >
      <div data-mentor-media className="absolute -inset-y-[8%] inset-x-0">
        {mentor.profile_img ? (
          <img
            src={mentor.profile_img}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div
            className="grid size-full place-items-center"
            style={{
              background: `radial-gradient(120% 90% at 30% 20%, color-mix(in srgb, ${tint} 35%, white), color-mix(in srgb, ${tint} 85%, black))`,
            }}
          >
            <span className="text-[88px] font-bold tracking-[-0.04em] text-white/90">
              {initials(mentor.full_name)}
            </span>
          </div>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/35 to-transparent p-5 pt-16 text-white">
        <p className="text-lg font-semibold">{mentor.full_name}</p>
        <p className="mt-0.5 text-sm text-white/80">
          {mentor.job ?? fallbackJob}
        </p>
      </div>
    </li>
  );
}

export function MentorsSection() {
  const text = useLandingText();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const { data: mentors, isPending, isError } = usePublicMentors();
  const count = mentors?.length ?? 0;

  useGSAP(
    () => {
      if (!count) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-mentor-card]", {
          x: 80,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: track.current, start: "top 85%" },
        });
        gsap.utils
          .toArray<HTMLElement>("[data-mentor-media]")
          .forEach((media) => {
            gsap.fromTo(
              media,
              { yPercent: -6 },
              {
                yPercent: 6,
                ease: "none",
                scrollTrigger: {
                  trigger: media.parentElement,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
      });
    },
    { scope: root, dependencies: [count], revertOnUpdate: true },
  );

  if (isError || (!isPending && count === 0)) return null;

  const scrollBy = (direction: 1 | -1) => {
    const node = track.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>("[data-mentor-card]");
    const distance = (card?.offsetWidth ?? 300) + 24;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    node.scrollBy({
      left: distance * direction,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const arrow =
    "grid size-11 place-items-center rounded-full border border-(--l-line) bg-(--l-surface) text-(--l-ink) transition-[background-color,scale] duration-150 hover:bg-(--l-soft) focus-visible:outline-2 focus-visible:outline-(--l-blue) active:scale-[0.95]";

  return (
    <section ref={root} id="mentors" className="scroll-mt-20 py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-(--l-ink) lg:text-[44px]">
            {text.mentorsTitle}
          </h2>
          <p className="mt-4 text-base text-(--l-text) lg:text-lg">
            {text.mentorsText}
          </p>
        </div>
        {count > 3 && (
          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              className={arrow}
              aria-label={text.prev}
              onClick={() => scrollBy(-1)}
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              className={arrow}
              aria-label={text.next}
              onClick={() => scrollBy(1)}
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}
      </div>
      <ul
        ref={track}
        className="landing-scroll-x mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-2 md:px-8 xl:px-[max(2rem,calc((100vw-1280px)/2+2rem))]"
        style={{
          scrollPaddingInline:
            "max(1.25rem, calc((100vw - 1280px) / 2 + 2rem))",
        }}
      >
        {isPending
          ? Array.from({ length: 4 }, (_, index) => (
              <li
                key={index}
                className="aspect-[4/5] w-[260px] shrink-0 animate-pulse rounded-xl bg-(--l-soft) sm:w-[300px] lg:w-[320px]"
              />
            ))
          : mentors.map((mentor) => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                fallbackJob={text.mentorFallbackJob}
              />
            ))}
      </ul>
    </section>
  );
}
