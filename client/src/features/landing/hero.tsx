import { lazy, Suspense, useRef, useState } from "react";
import { HERO_VIEW_HEIGHT, heroTiles } from "./hero-tiles";
import { useLandingText } from "./landing-text";
import {
  gsap,
  MOTION_OK,
  supportsWebGL,
  useGSAP,
  useReducedMotion,
  scrollToSection,
} from "./motion";

const HeroScene = lazy(() => import("./hero-scene"));

function Words({ text, gradient }: { text: string; gradient?: boolean }) {
  const words = text.split(" ");
  const count = words.length;
  return words.map((word, index) => (
    <span key={`${word}-${index}`} className="landing-word">
      <span
        data-hero-word
        className={gradient ? "landing-headline-gradient" : undefined}
        style={
          gradient
            ? {
                backgroundSize: `${count * 100}% 100%`,
                backgroundPosition: `${count > 1 ? (index / (count - 1)) * 100 : 0}% 0`,
              }
            : undefined
        }
      >
        {word}
      </span>
      {" "}
    </span>
  ));
}

function StaticArt({ hidden }: { hidden: boolean }) {
  const tiles = [...heroTiles].sort((a, b) => a.position[2] - b.position[2]);
  return (
    <div
      className="absolute inset-0 transition-opacity duration-700"
      style={{ opacity: hidden ? 0 : 1 }}
      aria-hidden
    >
      {tiles.map((tile, index) => {
        const size = (tile.size / HERO_VIEW_HEIGHT) * 100 * 0.92;
        return (
          <div
            key={tile.glyph}
            className="landing-art-tile absolute"
            style={{
              left: `${50 + (tile.position[0] / HERO_VIEW_HEIGHT) * 100}%`,
              top: `${50 - (tile.position[1] / HERO_VIEW_HEIGHT) * 100}%`,
              width: `${size}%`,
              aspectRatio: "1",
              animationDelay: `${index * -0.9}s`,
            }}
          >
            <div
              className="grid size-full -translate-1/2 place-items-center rounded-[22%] font-bold text-white"
              style={{
                rotate: `${tile.tilt[2] * -40}deg`,
                background: `linear-gradient(145deg, color-mix(in srgb, ${tile.color} 70%, white), ${tile.color} 55%, color-mix(in srgb, ${tile.color} 75%, black))`,
                boxShadow: `0 18px 40px -12px color-mix(in srgb, ${tile.color} 55%, transparent), inset 0 2px 0 rgba(255,255,255,0.35)`,
                containerType: "size",
              }}
            >
              <span
                style={{ fontSize: tile.glyph.length > 2 ? "32cqw" : "42cqw" }}
              >
                {tile.glyph}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Hero() {
  const text = useLandingText();
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [sceneReady, setSceneReady] = useState(false);
  const show3d = !reduced && supportsWebGL();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        intro
          .from("[data-hero-word]", {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.06,
          })
          .from(
            "[data-hero-fade]",
            { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.08 },
            "-=0.7",
          )
          .from(
            "[data-hero-art]",
            { scale: 0.86, autoAlpha: 0, duration: 1.4 },
            0.15,
          );

        gsap.to("[data-hero-copy]", {
          yPercent: -18,
          autoAlpha: 0.2,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        gsap.to(progress, {
          current: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="home"
      className="relative -mt-[76px] overflow-hidden pt-[76px]"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(55% 70% at 8% 40%, var(--l-glow-a), transparent 70%), radial-gradient(45% 70% at 100% 70%, var(--l-glow-b), transparent 70%)",
          maskImage: "linear-gradient(to bottom, black 70%, transparent)",
        }}
      />
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-6 px-5 pt-8 pb-10 md:px-8 lg:min-h-[640px] lg:grid-cols-[1.05fr_1fr] lg:pt-4 lg:pb-12">
        <div data-hero-copy className="max-w-[620px]">
          <h1 className="text-[40px] leading-[1.12] font-bold tracking-[-0.025em] text-(--l-ink) sm:text-[52px] lg:text-[62px]">
            <Words text={text.heroLead} gradient />
            <Words text={text.heroTail} />
          </h1>
          <p
            data-hero-fade
            className="mt-6 max-w-[540px] text-[17px] leading-[1.6] text-(--l-text) lg:text-lg"
          >
            {text.heroText}
          </p>
          <button
            type="button"
            data-hero-fade
            onClick={() => scrollToSection("courses")}
            className="mt-9 inline-flex h-12 items-center rounded-full bg-(--l-blue) px-7 text-[15px] font-medium text-white shadow-[0_10px_24px_-10px_var(--l-blue)] transition-[background-color,scale] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97]"
          >
            {text.heroCta}
          </button>
        </div>

        <div
          data-hero-art
          className="relative mx-auto aspect-square w-full max-w-[540px]"
        >
          <div
            className="absolute inset-x-[14%] bottom-[2%] h-[9%] rounded-[50%] bg-(--l-blue) opacity-15 blur-2xl"
            aria-hidden
          />
          <StaticArt hidden={sceneReady} />
          {show3d && (
            <div
              className="absolute inset-0 transition-opacity duration-700"
              style={{ opacity: sceneReady ? 1 : 0 }}
            >
              <Suspense fallback={null}>
                <HeroScene
                  progress={progress}
                  onReady={() => setSceneReady(true)}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
