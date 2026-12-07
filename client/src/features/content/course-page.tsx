import { useParams } from "react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/states";
import { useMe } from "@/features/auth/auth-api";
import { useT } from "@/lib/i18n";
import { useBase, useCourseInfo } from "./content-api";
import { ContentHeader } from "./content-ui";
import { SectionsTab } from "./sections-tab";
import { MembersTab } from "./members-tab";
import { HomeworkTab } from "./homework-tab";
import { ResultsTab } from "./results-tab";
import { CourseQaTab } from "@/features/qa/course-qa-tab";

export function CoursePage() {
  const t = useT();
  const courseId = Number(useParams().courseId);
  const base = useBase();
  const { data: me } = useMe();
  const course = useCourseInfo(courseId);
  const isAdmin = me?.role === "admin";

  if (course.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 w-80" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }
  if (course.isError) {
    return <ErrorState error={course.error} onRetry={() => course.refetch()} />;
  }

  return (
    <>
      <ContentHeader
        title={course.data.title}
        crumbs={[
          {
            label: t("Courses"),
            to: `${base === "/admin" ? "/admin/courses" : "/mentor"}`,
          },
          { label: course.data.title },
        ]}
      />
      <Tabs defaultValue="sections">
        <TabsList className="mb-4 flex-wrap group-data-horizontal/tabs:h-auto">
          <TabsTrigger value="sections">{t("Sections")}</TabsTrigger>
          <TabsTrigger value="students">{t("Students")}</TabsTrigger>
          {isAdmin && <TabsTrigger value="mentors">{t("Mentors")}</TabsTrigger>}
          <TabsTrigger value="homework">{t("Homework")}</TabsTrigger>
          <TabsTrigger value="qa">{t("Q&A")}</TabsTrigger>
          <TabsTrigger value="results">{t("Results")}</TabsTrigger>
        </TabsList>
        <TabsContent value="sections">
          <SectionsTab courseId={courseId} />
        </TabsContent>
        <TabsContent value="students">
          <MembersTab courseId={courseId} role="student" canManage={isAdmin} />
        </TabsContent>
        {isAdmin && (
          <TabsContent value="mentors">
            <MembersTab courseId={courseId} role="mentor" canManage />
          </TabsContent>
        )}
        <TabsContent value="homework">
          <HomeworkTab courseId={courseId} />
        </TabsContent>
        <TabsContent value="qa">
          <CourseQaTab courseId={courseId} />
        </TabsContent>
        <TabsContent value="results">
          <ResultsTab courseId={courseId} />
        </TabsContent>
      </Tabs>
    </>
  );
}
