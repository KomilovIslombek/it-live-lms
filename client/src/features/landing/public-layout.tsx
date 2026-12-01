import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import "@fontsource-variable/inter";
import "./landing.css";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";

const THEME_KEY = "lms-landing-theme";
const SETTLE_MS = 2000;

function initialDark() {
  return localStorage.getItem(THEME_KEY) === "dark";
}

export function PublicLayout({
  title,
  ready = true,
  children,
}: {
  title: string;
  ready?: boolean;
  children: ReactNode;
}) {
  const [dark, setDark] = useState(initialDark);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    return () => root.classList.remove("dark");
  }, [dark]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${title} — iTlive`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  useEffect(() => {
    if (!ready) return;
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash.slice(1);
    const follow = () => document.getElementById(id)?.scrollIntoView();
    const frame = requestAnimationFrame(follow);
    const observer = new ResizeObserver(follow);
    observer.observe(document.body);
    const stop = () => observer.disconnect();
    const timer = window.setTimeout(stop, SETTLE_MS);
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((name) =>
      window.addEventListener(name, stop, { once: true, passive: true }),
    );
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      stop();
      events.forEach((name) => window.removeEventListener(name, stop));
    };
  }, [pathname, hash, ready]);

  const toggleTheme = () => {
    const next = !dark;
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    setDark(next);
  };

  return (
    <div className="landing min-h-svh overflow-x-clip">
      <LandingHeader dark={dark} onToggleTheme={toggleTheme} />
      <main>{children}</main>
      <LandingFooter />
    </div>
  );
}
