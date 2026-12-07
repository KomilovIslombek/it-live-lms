import { useState } from "react";
import { MessagesSquare } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/states";
import { FormDialog } from "@/components/form-dialog";
import { errorMessage } from "@/lib/api";
import { useT } from "@/lib/i18n";
import {
  useAnswerQuestion,
  useCourseQuestions,
  useDeleteQuestion,
  type LessonQuestion,
  type QuestionFilter,
} from "./qa-api";
import { QuestionItem } from "./question-item";

const answerSchema = z.object({
  answer: z.string().trim().min(1, "Write an answer").max(10000),
});
type AnswerForm = z.infer<typeof answerSchema>;

export function CourseQaTab({ courseId }: { courseId: number }) {
  const t = useT();
  const [filter, setFilter] = useState<QuestionFilter>("unanswered");
  const questions = useCourseQuestions(courseId, filter);
  const answer = useAnswerQuestion();
  const remove = useDeleteQuestion("staff");
  const [answering, setAnswering] = useState<LessonQuestion | null>(null);
  const [deleting, setDeleting] = useState<LessonQuestion | null>(null);

  return (
    <>
      <Tabs
        value={filter}
        onValueChange={(v) => setFilter(v as QuestionFilter)}
      >
        <TabsList className="mb-4">
          <TabsTrigger value="unanswered">{t("Unanswered")}</TabsTrigger>
          <TabsTrigger value="answered">{t("Answered")}</TabsTrigger>
          <TabsTrigger value="all">{t("All")}</TabsTrigger>
        </TabsList>
      </Tabs>

      {questions.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : questions.isError ? (
        <ErrorState
          error={questions.error}
          onRetry={() => questions.refetch()}
        />
      ) : questions.data.length === 0 ? (
        <EmptyState
          icon={<MessagesSquare />}
          title={
            filter === "unanswered"
              ? t("No open questions")
              : t("No questions here")
          }
          description={t(
            "Questions students ask under the lessons of this course show up here.",
          )}
        />
      ) : (
        <div className="space-y-3">
          {questions.data.map((q) => (
            <Card key={q.id} className="py-0">
              <CardContent className="p-4">
                <QuestionItem
                  question={q}
                  showLesson
                  actions={
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => setDeleting(q)}
                      >
                        {t("Delete")}
                      </Button>
                      <Button
                        size="sm"
                        variant={q.answer === null ? "default" : "outline"}
                        onClick={() => setAnswering(q)}
                      >
                        {q.answer === null ? t("Answer") : t("Edit answer")}
                      </Button>
                    </>
                  }
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FormDialog<AnswerForm>
        open={answering !== null}
        onOpenChange={(open) => !open && setAnswering(null)}
        title={t("Answer the question")}
        description={answering?.question}
        schema={answerSchema}
        defaults={{ answer: answering?.answer ?? "" }}
        fields={[
          {
            name: "answer",
            label: t("Answer"),
            kind: "textarea",
            placeholder: t(
              "Explain it so every student of the course understands",
            ),
          },
        ]}
        submitLabel={t("Send answer")}
        onSubmit={(values) =>
          answer
            .mutateAsync({ id: answering!.id, answer: values.answer })
            .then(() => toast.success(t("Answer sent")))
        }
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("Delete this question?")}
        description={t(
          "The question and its answer disappear for every student of the course.",
        )}
        confirmLabel={t("Delete")}
        pending={remove.isPending}
        onConfirm={() =>
          remove.mutate(deleting!.id, {
            onSuccess: () => {
              toast.success(t("Question deleted"));
              setDeleting(null);
            },
            onError: (error) => toast.error(errorMessage(error)),
          })
        }
      />
    </>
  );
}
