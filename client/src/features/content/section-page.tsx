import { useState } from "react";
import { Link, useParams } from "react-router";
import { ChevronRight, PlayCircle, Video } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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
  useLessons,
  useSection,
  type Lesson,
} from "./content-api";
import { AddButton, ContentHeader, RowActions } from "./content-ui";

const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

const lessonSchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(255),
  description: z.string().trim().min(1, "Describe the lesson"),
  position: z.string().trim().regex(/^\d*$/, "A whole number"),
  video: z
    .instanceof(File)
    .refine((f) => VIDEO_TYPES.includes(f.type), "mp4, webm or mov")
    .nullable(),
});
type LessonForm = z.infer<typeof lessonSchema>;

export function SectionPage() {
  const t = useT();
  const sectionId = Number(useParams().sectionId);
  const base = useBase();
  const section = useSection(sectionId);
  const course = useCourseInfo(section.data?.course_id ?? 0);
  const lessons = useLessons(sectionId);
  const [editing, setEditing] = useState<Lesson | "new" | null>(null);
  const save = useContentMutation((v: { id?: number; body: FormData }) =>
    v.id
      ? { method: "PATCH", path: `/lessons/${v.id}`, body: v.body }
      : {
          method: "POST",
          path: `/sections/${sectionId}/lessons`,
          body: v.body,
        },
  );
  const remove = useContentMutation((id: number) => ({
    method: "DELETE",
    path: `/lessons/${id}`,
  }));
  const current = editing && editing !== "new" ? editing : null;

  if (section.isError)
    return (
      <ErrorState error={section.error} onRetry={() => section.refetch()} />
    );

  return (
    <>
      <ContentHeader
        title={section.data?.title ?? "…"}
        crumbs={[
          {
            label: t("Courses"),
            to: base === "/admin" ? "/admin/courses" : "/mentor",
          },
          {
            label: course.data?.title ?? "…",
            to: section.data
              ? `${base}/courses/${section.data.course_id}`
              : undefined,
          },
          { label: t("Lessons") },
        ]}
        actions={<AddButton onClick={() => setEditing("new")} />}
      />

      {lessons.isPending || section.isPending ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : lessons.isError ? (
        <ErrorState error={lessons.error} onRetry={() => lessons.refetch()} />
      ) : lessons.data.length === 0 ? (
        <EmptyState
          icon={<PlayCircle />}
          title={t("No lessons yet")}
          description={t(
            "Add a lesson with a video, then its materials, tasks and exams.",
          )}
        />
      ) : (
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 pl-4">№</TableHead>
                <TableHead>{t("Lesson")}</TableHead>
                <TableHead>{t("Video")}</TableHead>
                <TableHead>{t("Materials")}</TableHead>
                <TableHead className="w-28 pr-4 text-right">
                  {t("Actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lessons.data.map((lesson, index) => (
                <TableRow key={lesson.id}>
                  <TableCell className="pl-4 text-muted-foreground tabular-nums">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <Link
                      to={`${base}/lessons/${lesson.id}`}
                      className="inline-flex items-center gap-1 font-medium hover:text-primary"
                    >
                      {lesson.title}
                      <ChevronRight className="size-4" />
                    </Link>
                    <div className="line-clamp-1 text-xs text-muted-foreground">
                      {lesson.description}
                    </div>
                  </TableCell>
                  <TableCell>
                    {lesson.video_url ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700">
                        <Video className="size-4" /> {t("Uploaded")}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {lesson.materials_count}
                  </TableCell>
                  <TableCell className="pr-4">
                    <RowActions
                      onEdit={() => setEditing(lesson)}
                      onDelete={() => remove.mutateAsync(lesson.id)}
                      pending={remove.isPending}
                      deleteTitle={t("Delete “{name}”?", {
                        name: lesson.title,
                      })}
                      deleteDescription={t(
                        "Its video, materials, tasks and exams are deleted too.",
                      )}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <FormDialog<LessonForm>
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={current ? t("Edit lesson") : t("New lesson")}
        description={
          current
            ? t("Leave the video empty to keep the current one.")
            : undefined
        }
        schema={lessonSchema}
        defaults={{
          title: current?.title ?? "",
          description: current?.description ?? "",
          position: String(current?.position ?? lessons.data?.length ?? 0),
          video: null,
        }}
        fields={[
          { name: "title", label: t("Title"), kind: "text" },
          { name: "description", label: t("Description"), kind: "textarea" },
          { name: "position", label: t("Order"), kind: "number", half: true },
          {
            name: "video",
            label: t("Video"),
            kind: "file",
            accept: VIDEO_TYPES.join(","),
            hint: t("mp4, webm or mov, up to 500 MB"),
          },
        ]}
        submitLabel={t("Save")}
        onSubmit={(values) =>
          save
            .mutateAsync({ id: current?.id, body: toFormData(values) })
            .then(() => toast.success(t("Saved")))
        }
      />
    </>
  );
}
