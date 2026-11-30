import { useState } from "react";
import { useParams } from "react-router";
import { BookOpenText, ClipboardList, ListChecks } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/states";
import { FormDialog } from "@/components/form-dialog";
import { toFormData } from "@/lib/form-data";
import { useT } from "@/lib/i18n";
import {
  useBase,
  useContentMutation,
  useCourseInfo,
  useExams,
  useExercises,
  useLesson,
  useMaterials,
  useSection,
  type Exam,
  type Exercise,
  type Material,
} from "./content-api";
import { AddButton, ContentHeader, FileChips, RowActions } from "./content-ui";
import { QuestionsDialog } from "./questions-dialog";

type TabName = "materials" | "exercises" | "exams";

const materialSchema = z.object({
  description: z.string().trim().min(1, "Describe the material"),
  files: z.array(z.instanceof(File)).max(20, "Up to 20 files"),
});
const exerciseSchema = z.object({
  title: z.string().trim().min(1, "Describe the task"),
  files: z.array(z.instanceof(File)).max(20, "Up to 20 files"),
});
const examSchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(255),
  pass_percent: z
    .string()
    .trim()
    .regex(/^(\d{1,2}|100)$/, "0 to 100"),
});

export function LessonPage() {
  const t = useT();
  const lessonId = Number(useParams().lessonId);
  const base = useBase();
  const lesson = useLesson(lessonId);
  const section = useSection(lesson.data?.section_id ?? 0);
  const course = useCourseInfo(lesson.data?.course_id ?? 0);
  const [tab, setTab] = useState<TabName>("materials");
  const [editing, setEditing] = useState<{
    kind: TabName;
    item: Material | Exercise | Exam | null;
  } | null>(null);
  const [questionsOf, setQuestionsOf] = useState<Exam | null>(null);

  const materials = useMaterials(lessonId);
  const exercises = useExercises(lessonId);
  const exams = useExams(lessonId);

  const save = useContentMutation(
    (v: { kind: TabName; id?: number; body: unknown }) =>
      v.id
        ? { method: "PATCH", path: `/${v.kind}/${v.id}`, body: v.body }
        : {
            method: "POST",
            path: `/lessons/${lessonId}/${v.kind}`,
            body: v.body,
          },
  );
  const remove = useContentMutation((v: { kind: TabName; id: number }) => ({
    method: "DELETE",
    path: `/${v.kind}/${v.id}`,
  }));

  if (lesson.isError)
    return <ErrorState error={lesson.error} onRetry={() => lesson.refetch()} />;

  const editingMaterial =
    editing?.kind === "materials" ? (editing.item as Material | null) : null;
  const editingExercise =
    editing?.kind === "exercises" ? (editing.item as Exercise | null) : null;
  const editingExam =
    editing?.kind === "exams" ? (editing.item as Exam | null) : null;
  const done = () => toast.success(t("Saved"));

  return (
    <>
      <ContentHeader
        title={lesson.data?.title ?? "…"}
        crumbs={[
          {
            label: t("Courses"),
            to: base === "/admin" ? "/admin/courses" : "/mentor",
          },
          {
            label: course.data?.title ?? "…",
            to: lesson.data
              ? `${base}/courses/${lesson.data.course_id}`
              : undefined,
          },
          {
            label: section.data?.title ?? "…",
            to: lesson.data
              ? `${base}/sections/${lesson.data.section_id}`
              : undefined,
          },
          { label: lesson.data?.title ?? "…" },
        ]}
      />

      {lesson.isPending ? (
        <Skeleton className="mb-6 aspect-video max-w-3xl rounded-xl" />
      ) : lesson.data.video_url ? (
        <video
          src={lesson.data.video_url}
          controls
          preload="metadata"
          className="mb-6 aspect-video w-full max-w-3xl rounded-xl bg-black"
        />
      ) : null}

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabName)}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="materials">{t("Materials")}</TabsTrigger>
            <TabsTrigger value="exercises">{t("Tasks")}</TabsTrigger>
            <TabsTrigger value="exams">{t("Exams")}</TabsTrigger>
          </TabsList>
          <AddButton onClick={() => setEditing({ kind: tab, item: null })} />
        </div>

        <TabsContent value="materials">
          <ContentTable
            query={materials}
            empty={
              <EmptyState
                icon={<BookOpenText />}
                title={t("No materials yet")}
                description={t("Add slides, code or notes for this lesson.")}
              />
            }
            head={[t("Description"), t("Attached files")]}
            row={(m: Material) => [
              <span className="whitespace-pre-line">{m.description}</span>,
              <FileChips files={m.files} />,
            ]}
            actions={(m: Material) => (
              <RowActions
                onEdit={() => setEditing({ kind: "materials", item: m })}
                onDelete={() =>
                  remove.mutateAsync({ kind: "materials", id: m.id })
                }
                pending={remove.isPending}
                deleteTitle={t("Delete this material?")}
                deleteDescription={t("Its files are deleted too.")}
              />
            )}
          />
        </TabsContent>

        <TabsContent value="exercises">
          <ContentTable
            query={exercises}
            empty={
              <EmptyState
                icon={<ClipboardList />}
                title={t("No tasks yet")}
                description={t("Students send their homework for each task.")}
              />
            }
            head={[t("Task"), t("Attached files")]}
            row={(x: Exercise) => [
              <span className="font-medium">{x.title}</span>,
              <FileChips files={x.files} />,
            ]}
            actions={(x: Exercise) => (
              <RowActions
                onEdit={() => setEditing({ kind: "exercises", item: x })}
                onDelete={() =>
                  remove.mutateAsync({ kind: "exercises", id: x.id })
                }
                pending={remove.isPending}
                deleteTitle={t("Delete this task?")}
                deleteDescription={t(
                  "Students' submitted homework for it is deleted too.",
                )}
              />
            )}
          />
        </TabsContent>

        <TabsContent value="exams">
          <ContentTable
            query={exams}
            empty={
              <EmptyState
                icon={<ListChecks />}
                title={t("No exams yet")}
                description={t(
                  "Add an exam, then its questions with four answers.",
                )}
              />
            }
            head={[t("Exam"), t("Pass mark"), t("Questions"), t("Attempts")]}
            row={(e: Exam) => [
              <span className="font-medium">{e.title}</span>,
              <span className="tabular-nums">{e.pass_percent}%</span>,
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuestionsOf(e)}
              >
                {t("Questions")} ({e.questions_count})
              </Button>,
              <span className="tabular-nums">{e.attempts_count}</span>,
            ]}
            actions={(e: Exam) => (
              <RowActions
                onEdit={() => setEditing({ kind: "exams", item: e })}
                onDelete={() => remove.mutateAsync({ kind: "exams", id: e.id })}
                pending={remove.isPending}
                deleteTitle={t("Delete “{name}”?", { name: e.title })}
                deleteDescription={t(
                  "Its questions and all attempts are deleted too.",
                )}
              />
            )}
          />
        </TabsContent>
      </Tabs>

      <FormDialog
        open={editing?.kind === "materials"}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editingMaterial ? t("Edit material") : t("New material")}
        description={
          editingMaterial
            ? t("New files replace the old ones; leave empty to keep them.")
            : undefined
        }
        schema={materialSchema}
        defaults={{
          description: editingMaterial?.description ?? "",
          files: [],
        }}
        fields={[
          { name: "description", label: t("Description"), kind: "textarea" },
          {
            name: "files",
            label: t("Files"),
            kind: "files",
            hint: t("pdf, zip, docx, pptx, xlsx, txt, png, jpg; up to 20"),
          },
        ]}
        submitLabel={t("Save")}
        onSubmit={(v) =>
          save
            .mutateAsync({
              kind: "materials",
              id: editingMaterial?.id,
              body: toFormData(v),
            })
            .then(done)
        }
      />
      <FormDialog
        open={editing?.kind === "exercises"}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editingExercise ? t("Edit task") : t("New task")}
        description={
          editingExercise
            ? t("New files replace the old ones; leave empty to keep them.")
            : undefined
        }
        schema={exerciseSchema}
        defaults={{ title: editingExercise?.title ?? "", files: [] }}
        fields={[
          {
            name: "title",
            label: t("Task"),
            kind: "textarea",
            placeholder: t("What should the student do?"),
          },
          { name: "files", label: t("Files"), kind: "files" },
        ]}
        submitLabel={t("Save")}
        onSubmit={(v) =>
          save
            .mutateAsync({
              kind: "exercises",
              id: editingExercise?.id,
              body: toFormData(v),
            })
            .then(done)
        }
      />
      <FormDialog
        open={editing?.kind === "exams"}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editingExam ? t("Edit exam") : t("New exam")}
        schema={examSchema}
        defaults={{
          title: editingExam?.title ?? "",
          pass_percent: String(editingExam?.pass_percent ?? 60),
        }}
        fields={[
          { name: "title", label: t("Title"), kind: "text" },
          {
            name: "pass_percent",
            label: t("Pass mark, %"),
            kind: "number",
            half: true,
          },
        ]}
        submitLabel={t("Save")}
        onSubmit={(v) =>
          save
            .mutateAsync({
              kind: "exams",
              id: editingExam?.id,
              body: { title: v.title, pass_percent: Number(v.pass_percent) },
            })
            .then(done)
        }
      />
      <QuestionsDialog
        exam={questionsOf}
        onClose={() => setQuestionsOf(null)}
      />
    </>
  );
}

function ContentTable<T extends { id: number }>({
  query,
  empty,
  head,
  row,
  actions,
}: {
  query: {
    isPending: boolean;
    isError: boolean;
    error: unknown;
    data?: T[];
    refetch: () => unknown;
  };
  empty: React.ReactNode;
  head: string[];
  row: (item: T) => React.ReactNode[];
  actions: (item: T) => React.ReactNode;
}) {
  const t = useT();
  if (query.isPending) return <Skeleton className="h-40 rounded-xl" />;
  if (query.isError)
    return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (!query.data || query.data.length === 0) return <>{empty}</>;
  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            {head.map((label, i) => (
              <TableHead key={label} className={i === 0 ? "pl-4" : undefined}>
                {label}
              </TableHead>
            ))}
            <TableHead className="w-28 pr-4 text-right">
              {t("Actions")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {query.data.map((item) => (
            <TableRow key={item.id}>
              {row(item).map((cell, i) => (
                <TableCell
                  key={i}
                  className={
                    i === 0 ? "max-w-md pl-4 whitespace-normal" : undefined
                  }
                >
                  {cell}
                </TableCell>
              ))}
              <TableCell className="pr-4">{actions(item)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
