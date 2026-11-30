import { useState } from "react";
import { ClipboardCheck, MessageSquareText } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorState } from "@/components/states";
import { FormDialog } from "@/components/form-dialog";
import { formatDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  useContentMutation,
  useSubmissions,
  type Submission,
  type SubmissionStatus,
} from "./content-api";
import { FileChips } from "./content-ui";

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const t = useT();
  const style: Record<SubmissionStatus, string> = {
    pending: "bg-amber-100 text-amber-800",
    accepted: "bg-emerald-100 text-emerald-800",
    rejected: "bg-rose-100 text-rose-800",
  };
  const label: Record<SubmissionStatus, string> = {
    pending: t("Waiting for review"),
    accepted: t("Accepted"),
    rejected: t("Returned"),
  };
  return (
    <Badge className={cn("border-transparent", style[status])}>
      {label[status]}
    </Badge>
  );
}

const gradeSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
  score: z
    .string()
    .trim()
    .regex(/^(\d{1,2}|100)?$/, "0 to 100"),
  feedback: z.string().trim().max(5000),
});
type GradeForm = z.infer<typeof gradeSchema>;

export function HomeworkTab({ courseId }: { courseId: number }) {
  const t = useT();
  const [filter, setFilter] = useState<"all" | SubmissionStatus>("pending");
  const submissions = useSubmissions(
    courseId,
    filter === "all" ? undefined : filter,
  );
  const [grading, setGrading] = useState<Submission | null>(null);
  const grade = useContentMutation((v: { id: number; body: unknown }) => ({
    method: "PATCH",
    path: `/submissions/${v.id}`,
    body: v.body,
  }));

  return (
    <>
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList className="mb-4">
          <TabsTrigger value="pending">{t("To review")}</TabsTrigger>
          <TabsTrigger value="accepted">{t("Accepted")}</TabsTrigger>
          <TabsTrigger value="rejected">{t("Returned")}</TabsTrigger>
          <TabsTrigger value="all">{t("All")}</TabsTrigger>
        </TabsList>
      </Tabs>

      {submissions.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : submissions.isError ? (
        <ErrorState
          error={submissions.error}
          onRetry={() => submissions.refetch()}
        />
      ) : submissions.data.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck />}
          title={
            filter === "pending"
              ? t("Nothing to review")
              : t("No homework here")
          }
          description={t(
            "Homework students send for this course shows up here.",
          )}
        />
      ) : (
        <div className="space-y-3">
          {submissions.data.map((s) => (
            <Card key={s.id} className="py-0">
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium">{s.student}</div>
                    <div className="text-sm text-muted-foreground">
                      {s.lesson} · {s.exercise} · {formatDate(s.created_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {s.score !== null && (
                      <span className="text-sm font-semibold tabular-nums">
                        {s.score}/100
                      </span>
                    )}
                    <StatusBadge status={s.status} />
                  </div>
                </div>
                {s.answer && (
                  <p className="rounded-lg bg-muted/60 p-3 text-sm whitespace-pre-line">
                    {s.answer}
                  </p>
                )}
                <FileChips files={s.files} />
                {s.feedback && (
                  <p className="flex gap-2 text-sm text-muted-foreground">
                    <MessageSquareText className="mt-0.5 size-4 shrink-0" />
                    <span>
                      {s.feedback}
                      {s.grader && ` — ${s.grader}`}
                    </span>
                  </p>
                )}
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant={s.status === "pending" ? "default" : "outline"}
                    onClick={() => setGrading(s)}
                  >
                    {s.status === "pending" ? t("Review") : t("Change grade")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FormDialog<GradeForm>
        open={grading !== null}
        onOpenChange={(open) => !open && setGrading(null)}
        title={t("Review homework")}
        description={
          grading ? `${grading.student} · ${grading.exercise}` : undefined
        }
        schema={gradeSchema}
        defaults={{
          status: grading?.status === "rejected" ? "rejected" : "accepted",
          score:
            grading?.score !== null && grading?.score !== undefined
              ? String(grading.score)
              : "",
          feedback: grading?.feedback ?? "",
        }}
        fields={[
          {
            name: "status",
            label: t("Decision"),
            kind: "select",
            half: true,
            options: [
              { value: "accepted", label: t("Accept") },
              { value: "rejected", label: t("Return for rework") },
            ],
          },
          {
            name: "score",
            label: t("Score (0–100)"),
            kind: "number",
            half: true,
          },
          {
            name: "feedback",
            label: t("Feedback"),
            kind: "textarea",
            placeholder: t("What is good, what to fix"),
          },
        ]}
        submitLabel={t("Save")}
        onSubmit={(values) =>
          grade
            .mutateAsync({
              id: grading!.id,
              body: {
                status: values.status,
                score: values.score === "" ? null : Number(values.score),
                feedback: values.feedback || null,
              },
            })
            .then(() => toast.success(t("Saved")))
        }
      />
    </>
  );
}
