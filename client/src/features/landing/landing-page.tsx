import { useEffect, useState } from "react";
import "@fontsource-variable/inter";
import "./landing.css";
import { CoursesSection } from "./courses-section";
import { Hero } from "./hero";
import { JoinSection, WorldBand } from "./info-sections";
import { usePublicCategories } from "./landing-api";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";
import { useLandingText } from "./landing-text";
import { MentorsSection } from "./mentors-section";

const THEME_KEY = "lms-landing-theme";

function initialDark() {
  return localStorage.getItem(THEME_KEY) === "dark";
}

export default function LandingPage() {
  const text = useLandingText();
  const [dark, setDark] = useState(initialDark);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const { data: categories = [] } = usePublicCategories();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    return () => root.classList.remove("dark");
  }, [dark]);

  useEffect(() => {
    const previous = document.title;
    document.title = `iTlive — ${text.coursesTitle}`;
    return () => {
      document.title = previous;
    };
  }, [text.coursesTitle]);

  const toggleTheme = () => {
    const next = !dark;
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    setDark(next);
  };

  const pickCategory = (id: number | null) => {
    setCategoryId(id);
    setExpanded(false);
  };

  return (
    <div className="landing min-h-svh overflow-x-clip">
      <LandingHeader
        categories={categories}
        onPickCategory={pickCategory}
        dark={dark}
        onToggleTheme={toggleTheme}
      />
      <main>
        <Hero />
        <CoursesSection
          categories={categories}
          categoryId={categoryId}
          onCategory={pickCategory}
          expanded={expanded}
          onExpanded={setExpanded}
        />
        <JoinSection />
        <WorldBand />
        <MentorsSection />
      </main>
      <LandingFooter />
    </div>
  );
}
