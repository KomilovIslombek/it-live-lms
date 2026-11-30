import { useState } from "react";
import { GraduationCap, UserRound } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
import { formatDate, formatPhone } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { useUsers } from "@/features/admin/admin-api";
import {
  useContentMutation,
  useCourseMentors,
  useCourseStudents,
} from "./content-api";
import { AddButton, RowActions } from "./content-ui";

const pickSchema = z.object({ user_id: z.string().min(1, "Pick a person") });
type PickForm = z.infer<typeof pickSchema>;

export function MembersTab({
  courseId,
  role,
  canManage,
}: {
  courseId: number;
  role: "student" | "mentor";
  canManage: boolean;
}) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  const students = useCourseStudents(courseId);
  const mentors = useCourseMentors(courseId, role === "mentor");
  const people = useUsers({ page: 1, limit: 100, role }, canManage);
  const path = role === "student" ? "students" : "mentors";
  const add = useContentMutation((userId: number) => ({
    method: "POST",
    path: `/admin/courses/${courseId}/${path}`,
    body: { user_id: userId },
  }));
  const remove = useContentMutation((userId: number) => ({
    method: "DELETE",
    path: `/admin/courses/${courseId}/${path}/${userId}`,
  }));

  const query = role === "student" ? students : mentors;
  const inCourse = new Set((query.data ?? []).map((m) => m.user_id));
  const options = (people.data?.users ?? [])
    .filter((user) => user.status && !inCourse.has(user.id))
    .map((user) => ({
      value: String(user.id),
      label: `${user.full_name} · ${formatPhone(user.phone)}`,
    }));

  return (
    <>
      {canManage && (
        <div className="mb-4 flex justify-end">
          <AddButton
            onClick={() => setAdding(true)}
            label={
              role === "student" ? t("Enroll a student") : t("Link a mentor")
            }
          />
        </div>
      )}
      {query.isPending ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EmptyState
          icon={role === "student" ? <GraduationCap /> : <UserRound />}
          title={
            role === "student" ? t("No students yet") : t("No mentors yet")
          }
          description={
            role === "student"
              ? t("Enrolled students and their progress show up here.")
              : t("Link a mentor so they can manage this course.")
          }
        />
      ) : (
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{t("Name")}</TableHead>
                <TableHead>{t("Phone")}</TableHead>
                {role === "student" && (
                  <TableHead className="w-64">{t("Progress")}</TableHead>
                )}
                {role === "student" && (
                  <TableHead className="hidden md:table-cell">
                    {t("Enrolled")}
                  </TableHead>
                )}
                {canManage && <TableHead className="w-20 pr-4" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {role === "student"
                ? students.data?.map((s) => (
                    <TableRow key={s.user_id}>
                      <TableCell className="pl-4 font-medium">
                        {s.full_name}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatPhone(s.phone)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Progress
                            value={s.progress_percent}
                            className="flex-1"
                          />
                          <span className="w-20 text-right text-xs text-muted-foreground tabular-nums">
                            {s.lessons_done}/{s.lessons_total} ·{" "}
                            {s.progress_percent}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {formatDate(s.enrolled_at)}
                      </TableCell>
                      {canManage && (
                        <TableCell className="pr-4">
                          <RowActions
                            onDelete={() => remove.mutateAsync(s.user_id)}
                            pending={remove.isPending}
                            deleteTitle={t("Unenroll {name}?", {
                              name: s.full_name,
                            })}
                            deleteDescription={t(
                              "Their progress and results are kept.",
                            )}
                          />
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                : mentors.data?.map((m) => (
                    <TableRow key={m.user_id}>
                      <TableCell className="pl-4 font-medium">
                        {m.full_name}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatPhone(m.phone)}
                      </TableCell>
                      {canManage && (
                        <TableCell className="pr-4">
                          <RowActions
                            onDelete={() => remove.mutateAsync(m.user_id)}
                            pending={remove.isPending}
                            deleteTitle={t("Unlink {name}?", {
                              name: m.full_name,
                            })}
                            deleteDescription={t(
                              "They lose access to this course.",
                            )}
                          />
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {canManage && (
        <FormDialog<PickForm>
          open={adding}
          onOpenChange={setAdding}
          title={
            role === "student" ? t("Enroll a student") : t("Link a mentor")
          }
          description={
            options.length === 0
              ? t(
                  "Everyone with this role is already here. Add users on the Users page first.",
                )
              : undefined
          }
          schema={pickSchema}
          defaults={{ user_id: "" }}
          fields={[
            {
              name: "user_id",
              label: role === "student" ? t("Student") : t("Mentor"),
              kind: "select",
              placeholder: t("Choose"),
              options,
            },
          ]}
          submitLabel={t("Add")}
          onSubmit={(values) =>
            add
              .mutateAsync(Number(values.user_id))
              .then(() => toast.success(t("Added")))
          }
        />
      )}
    </>
  );
}
