import { useState } from "react";
import { Check, ListChecks } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { FormDialog } from "@/components/form-dialog";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  useContentMutation,
  useQuestions,
  type Exam,
  type Letter,
  type Question,
} from "./content-api";
import { AddButton, RowActions } from "./content-ui";

const letters: Letter[] = ["a", "b", "c", "d"];

const questionSchema = z.object({
  question: z.string().trim().min(1, "Write the question"),
  answer_a: z.string().trim().min(1, "Required").max(255),
  answer_b: z.string().trim().min(1, "Required").max(255),
  answer_c: z.string().trim().min(1, "Required").max(255),
  answer_d: z.string().trim().min(1, "Required").max(255),
  correct_answer: z.enum(["a", "b", "c", "d"]),
});
type QuestionForm = z.infer<typeof questionSchema>;

export function QuestionsDialog({
  exam,
  onClose,
}: {
  exam: Exam | null;
  onClose: () => void;
}) {
  const t = useT();
  const questions = useQuestions(exam?.id ?? null);
  const [editing, setEditing] = useState<Question | "new" | null>(null);
  const save = useContentMutation((v: { id?: number; body: unknown }) =>
    v.id
      ? { method: "PATCH", path: `/questions/${v.id}`, body: v.body }
      : { method: "POST", path: `/exams/${exam?.id}/questions`, body: v.body },
  );
  const remove = useContentMutation((id: number) => ({
    method: "DELETE",
    path: `/questions/${id}`,
  }));
  const current = editing && editing !== "new" ? editing : null;

  return (
    <>
      <Dialog
        open={exam !== null && editing === null}
        onOpenChange={(open) => !open && onClose()}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{exam?.title}</DialogTitle>
            <DialogDescription>
              {t(
                "Four answers per question; the student never sees which one is correct.",
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <AddButton
              onClick={() => setEditing("new")}
              label={t("Add question")}
            />
          </div>
          {questions.isPending ? (
            <Skeleton className="h-40 rounded-xl" />
          ) : questions.isError ? (
            <ErrorState
              error={questions.error}
              onRetry={() => questions.refetch()}
            />
          ) : questions.data.length === 0 ? (
            <EmptyState
              icon={<ListChecks />}
              title={t("No questions yet")}
              description={t(
                "An exam needs at least one question before students can take it.",
              )}
            />
          ) : (
            <ol className="space-y-3">
              {questions.data.map((q, index) => (
                <li key={q.id} className="rounded-xl border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium">
                      {index + 1}. {q.question}
                    </p>
                    <RowActions
                      onEdit={() => setEditing(q)}
                      onDelete={() => remove.mutateAsync(q.id)}
                      pending={remove.isPending}
                      deleteTitle={t("Delete this question?")}
                      deleteDescription={t("Past attempts keep their scores.")}
                    />
                  </div>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {letters.map((letter) => {
                      const correct = q.correct_answer === letter;
                      return (
                        <li
                          key={letter}
                          className={cn(
                            "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm",
                            correct
                              ? "bg-emerald-50 text-emerald-900"
                              : "bg-muted/50",
                          )}
                        >
                          <span className="font-semibold uppercase">
                            {letter}
                          </span>
                          <span className="flex-1">
                            {q[`answer_${letter}`]}
                          </span>
                          {correct && (
                            <Check className="size-4 text-emerald-600" />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </DialogContent>
      </Dialog>

      <FormDialog<QuestionForm>
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={current ? t("Edit question") : t("New question")}
        schema={questionSchema}
        defaults={{
          question: current?.question ?? "",
          answer_a: current?.answer_a ?? "",
          answer_b: current?.answer_b ?? "",
          answer_c: current?.answer_c ?? "",
          answer_d: current?.answer_d ?? "",
          correct_answer: current?.correct_answer ?? "a",
        }}
        fields={[
          { name: "question", label: t("Question"), kind: "textarea" },
          { name: "answer_a", label: "A", kind: "text", half: true },
          { name: "answer_b", label: "B", kind: "text", half: true },
          { name: "answer_c", label: "C", kind: "text", half: true },
          { name: "answer_d", label: "D", kind: "text", half: true },
          {
            name: "correct_answer",
            label: t("Correct answer"),
            kind: "select",
            half: true,
            options: letters.map((l) => ({ value: l, label: l.toUpperCase() })),
          },
        ]}
        submitLabel={t("Save")}
        onSubmit={(values) =>
          save
            .mutateAsync({ id: current?.id, body: values })
            .then(() => toast.success(t("Saved")))
        }
      />
    </>
  );
}
