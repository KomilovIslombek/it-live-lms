import { useRef } from "react";
import { Link } from "react-router";
import { useLandingText } from "./landing-text";
import { gsap, MOTION_OK, scrollToSection, useGSAP } from "./motion";
import { WorldDots } from "./world-dots";

const primaryButton =
  "inline-flex h-11 items-center rounded-lg bg-(--l-blue) px-5 text-[15px] font-medium text-white transition-[background-color,scale] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97]";

export function JoinSection() {
  const text = useLandingText();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-join-card]", {
          y: 28,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  const cards = [
    {
      title: text.studentTitle,
      body: text.studentText,
      action: (
        <button
          type="button"
          onClick={() => scrollToSection("courses")}
          className={primaryButton}
        >
          {text.studentCta}
        </button>
      ),
    },
    {
      title: text.mentorTitle,
      body: text.mentorText,
      action: (
        <Link to="/login" className={primaryButton}>
          {text.mentorCta}
        </Link>
      ),
    },
  ];

  return (
    <section ref={root} id="about" className="scroll-mt-20 pb-20 lg:pb-28">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <h2 className="text-[28px] leading-tight font-bold tracking-[-0.02em] text-(--l-ink) lg:text-[34px]">
          {text.joinTitle}
        </h2>
        <p className="mt-4 max-w-[75ch] text-[15px] leading-relaxed text-(--l-text)">
          {text.joinText}
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.title}
              data-join-card
              className="rounded-xl bg-(--l-surface) p-6 shadow-(--l-shadow) lg:p-8"
            >
              <h3 className="text-xl font-semibold text-(--l-ink) lg:text-[22px]">
                {card.title}
              </h3>
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-(--l-text)">
                {card.body}
              </p>
              <div className="mt-6">{card.action}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorldBand() {
  const text = useLandingText();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-band-copy] > *", {
          y: 30,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative overflow-hidden bg-(--l-band) py-24 text-white lg:py-32"
    >
      <WorldDots />
      <div
        data-band-copy
        className="relative mx-auto max-w-[1280px] px-5 text-center md:px-8"
      >
        <h2 className="mx-auto max-w-[22ch] text-[30px] leading-tight font-bold tracking-[-0.02em] text-balance sm:text-[40px] lg:max-w-none lg:text-[48px]">
          {text.bandTitle}
        </h2>
        <p className="mt-5 text-lg text-white/90">{text.bandText}</p>
        <Link
          to="/login"
          className="mt-8 inline-flex h-12 items-center rounded-lg bg-white px-6 text-[15px] font-medium text-[#101828] transition-[background-color,scale] duration-150 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97]"
        >
          {text.bandCta}
        </Link>
      </div>
    </section>
  );
}
