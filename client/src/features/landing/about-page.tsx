import { useRef } from "react";
import { GraduationCap, Presentation, ShieldCheck } from "lucide-react";
import { usePublicStats, type PublicStats } from "./landing-api";
import { useLandingText } from "./landing-text";
import { MentorsSection } from "./mentors-section";
import { gsap, MOTION_OK, useGSAP } from "./motion";
import { PublicLayout } from "./public-layout";

const statOrder: (keyof PublicStats)[] = [
  "courses",
  "categories",
  "lessons",
  "mentors",
  "students",
];

function StatsBand() {
  const text = useLandingText();
  const root = useRef<HTMLElement>(null);
  const { data: stats, isPending, isError } = usePublicStats();

  const labels: Record<keyof PublicStats, string> = {
    courses: text.statCourses,
    categories: text.statCategories,
    lessons: text.statLessons,
    mentors: text.statMentors,
    students: text.statStudents,
  };

  useGSAP(
    () => {
      if (!stats) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const numbers = gsap.utils.toArray<HTMLElement>("[data-stat-value]");
        numbers.forEach((node) => {
          const target = Number(node.dataset.statValue);
          const counter = { value: 0 };
          node.textContent = "0";
          gsap.to(counter, {
            value: target,
            duration: 1.4,
            ease: "power2.out",
            snap: { value: 1 },
            onUpdate: () => {
              node.textContent = String(counter.value);
            },
            scrollTrigger: { trigger: root.current, start: "top 80%" },
          });
        });
      });
    },
    { scope: root, dependencies: [stats] },
  );

  if (isError) return null;

  return (
    <section
      ref={root}
      aria-labelledby="stats-title"
      className="relative overflow-hidden bg-(--l-band) py-16 text-white lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <h2
          id="stats-title"
          className="text-[26px] font-bold tracking-[-0.02em] lg:text-[32px]"
        >
          {text.statsTitle}
        </h2>
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {statOrder.map((key) => (
            <div
              key={key}
              className="flex flex-col border-l border-white/25 pl-5"
            >
              <dt className="order-2 mt-1 text-[15px] text-white/80">
                {labels[key]}
              </dt>
              <dd className="order-1 text-[44px] leading-none font-bold tracking-[-0.03em] tabular-nums lg:text-[56px]">
                {isPending || !stats ? (
                  <span className="inline-block h-[0.9em] w-16 animate-pulse rounded bg-white/25 align-middle" />
                ) : (
                  <span data-stat-value={stats[key]}>{stats[key]}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 text-sm text-white/70">{text.statsNote}</p>
      </div>
    </section>
  );
}

export default function AboutPage() {
  const text = useLandingText();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-about-head] > *", {
          y: 22,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
        });
        gsap.from("[data-role-card]", {
          y: 28,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-roles]", start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  const roles = [
    {
      icon: GraduationCap,
      title: text.roleStudentTitle,
      body: text.roleStudentText,
    },
    {
      icon: Presentation,
      title: text.roleMentorTitle,
      body: text.roleMentorText,
    },
    {
      icon: ShieldCheck,
      title: text.roleAdminTitle,
      body: text.roleAdminText,
    },
  ];

  return (
    <PublicLayout title={text.aboutTitle}>
      <div ref={root}>
        <section className="pt-10 pb-16 lg:pt-14 lg:pb-20">
          <div data-about-head className="mx-auto max-w-[1280px] px-5 md:px-8">
            <h1 className="text-[36px] leading-tight font-bold tracking-[-0.025em] text-(--l-ink) lg:text-[48px]">
              {text.aboutTitle}
            </h1>
            <p className="mt-6 max-w-[34ch] text-[24px] leading-[1.35] font-semibold tracking-[-0.015em] text-balance text-(--l-ink) lg:text-[30px]">
              {text.aboutLead}
            </p>
            <p className="mt-6 max-w-[68ch] text-base leading-[1.7] text-(--l-text) lg:text-lg">
              {text.aboutText}
            </p>
          </div>
        </section>

        <StatsBand />

        <section data-roles className="py-20 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8">
            <h2 className="text-[28px] leading-tight font-bold tracking-[-0.02em] text-(--l-ink) lg:text-[34px]">
              {text.rolesTitle}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {roles.map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  data-role-card
                  className="rounded-xl bg-(--l-surface) p-6 shadow-(--l-shadow) lg:p-8"
                >
                  <span className="grid size-12 place-items-center rounded-full bg-(--l-soft) text-(--l-blue)">
                    <Icon className="size-[22px]" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold text-(--l-ink)">
                    {title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-(--l-text)">
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <MentorsSection />
      </div>
    </PublicLayout>
  );
}
