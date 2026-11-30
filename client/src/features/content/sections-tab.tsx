import { useState } from "react";
import { Link } from "react-router";
import { ChevronRight, Layers } from "lucide-react";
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
import { useT } from "@/lib/i18n";
import {
  useBase,
  useContentMutation,
  useSections,
  type Section,
} from "./content-api";
import { AddButton, RowActions } from "./content-ui";

const sectionSchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(255),
  position: z.string().trim().regex(/^\d*$/, "A whole number"),
});
type SectionForm = z.infer<typeof sectionSchema>;

export function SectionsTab({ courseId }: { courseId: number }) {
  const t = useT();
  const base = useBase();
  const sections = useSections(courseId);
  const [editing, setEditing] = useState<Section | "new" | null>(null);
  const save = useContentMutation((v: { id?: number; body: unknown }) =>
    v.id
      ? { method: "PATCH", path: `/sections/${v.id}`, body: v.body }
      : { method: "POST", path: `/courses/${courseId}/sections`, body: v.body },
  );
  const remove = useContentMutation((id: number) => ({
    method: "DELETE",
    path: `/sections/${id}`,
  }));

  const current = editing && editing !== "new" ? editing : null;

  return (
    <>
      <div className="mb-4 flex justify-end">
        <AddButton onClick={() => setEditing("new")} />
      </div>
      {sections.isPending ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : sections.isError ? (
        <ErrorState error={sections.error} onRetry={() => sections.refetch()} />
      ) : sections.data.length === 0 ? (
        <EmptyState
          icon={<Layers />}
          title={t("No sections yet")}
          description={t(
            "Split the course into sections, then add lessons to each.",
          )}
        />
      ) : (
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 pl-4">№</TableHead>
                <TableHead>{t("Section")}</TableHead>
                <TableHead>{t("Lessons")}</TableHead>
                <TableHead className="w-28 pr-4 text-right">
                  {t("Actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.data.map((section, index) => (
                <TableRow key={section.id}>
                  <TableCell className="pl-4 text-muted-foreground tabular-nums">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <Link
                      to={`${base}/sections/${section.id}`}
                      className="inline-flex items-center gap-1 font-medium hover:text-primary"
                    >
                      {section.title}
                      <ChevronRight className="size-4" />
                    </Link>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {section.lessons_count}
                  </TableCell>
                  <TableCell className="pr-4">
                    <RowActions
                      onEdit={() => setEditing(section)}
                      onDelete={() => remove.mutateAsync(section.id)}
                      pending={remove.isPending}
                      deleteTitle={t("Delete “{name}”?", {
                        name: section.title,
                      })}
                      deleteDescription={t(
                        "Its lessons, materials, tasks and exams are deleted too.",
                      )}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <FormDialog<SectionForm>
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={current ? t("Edit section") : t("New section")}
        schema={sectionSchema}
        defaults={{
          title: current?.title ?? "",
          position: String(current?.position ?? sections.data?.length ?? 0),
        }}
        fields={[
          {
            name: "title",
            label: t("Title"),
            kind: "text",
            placeholder: t("e.g. Getting started"),
          },
          {
            name: "position",
            label: t("Order"),
            kind: "number",
            hint: t("0 comes first"),
          },
        ]}
        submitLabel={t("Save")}
        onSubmit={(values) =>
          save
            .mutateAsync({
              id: current?.id,
              body: {
                title: values.title,
                ...(values.position
                  ? { position: Number(values.position) }
                  : {}),
              },
            })
            .then(() => toast.success(t("Saved")))
        }
      />
    </>
  );
}
