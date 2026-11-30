import { useState } from "react";
import { CoursesSection } from "./courses-section";
import { Hero } from "./hero";
import { JoinSection, WorldBand } from "./info-sections";
import { usePublicCategories } from "./landing-api";
import { useLandingText } from "./landing-text";
import { MentorsSection } from "./mentors-section";
import { PublicLayout } from "./public-layout";

export default function LandingPage() {
  const text = useLandingText();
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const { data: categories = [] } = usePublicCategories();

  return (
    <PublicLayout title={text.coursesTitle}>
      <Hero />
      <CoursesSection
        categories={categories}
        categoryId={categoryId}
        onCategory={setCategoryId}
      />
      <JoinSection />
      <WorldBand />
      <MentorsSection />
    </PublicLayout>
  );
}
