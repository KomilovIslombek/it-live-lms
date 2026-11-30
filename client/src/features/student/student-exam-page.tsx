import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, CircleCheck, CircleX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useExam, useSubmitAttempt, type AttemptResult } from "./student-api";

const letters = ["a", "b", "c", "d"] as const;

export function StudentExamPage() {
  const t = useT();
  const examId = Number(useParams().examId);
  const exam = useExam(examId);
  const submit = useSubmitAttempt(examId);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);

  if (exam.isPending) return <Skeleton className="h-96 rounded-xl" />;
  if (exam.isError)
    return <ErrorState error={exam.error} onRetry={() => exam.refetch()} />;

  const e = exam.data;
  const answered = Object.keys(answers).length;
  const back = (
    <Button variant="ghost" size="sm" className="mb-4 -ml-2" asChild>
      <Link to={`/student/lessons/${e.lesson_id}`}>
        <ArrowLeft /> {t("Back to the lesson")}
      </Link>
    </Button>
  );

  if (result) {
    return (
      <div className="mx-auto max-w-xl">
        {back}
        <Card>
          <CardContent className="space-y-5 py-8 text-center">
            {result.passed ? (
              <CircleCheck className="mx-auto size-14 text-emerald-500" />
            ) : (
              <CircleX className="mx-auto size-14 text-rose-500" />
            )}
            <div>
              <div className="text-4xl font-semibold tabular-nums">
                {result.score_percent}%
              </div>
              <div className="mt-1 text-muted-foreground">
                {t("{c} of {n} correct · pass mark {p}%", {
                  c: result.correct_count,
                  n: result.total,
                  p: result.pass_percent,
                })}
              </div>
            </div>
            <p className="text-lg font-medium">
              {result.passed ? t("You passed!") : t("Not passed this time")}
            </p>
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setAnswers({});
                  setResult(null);
                }}
              >
                {t("Try again")}
              </Button>
              <Button asChild>
                <Link to={`/student/lessons/${e.lesson_id}`}>
                  {t("Back to the lesson")}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {back}
      <div className="mb-6 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">{e.title}</h1>
        <p className="text-sm text-muted-foreground">
          {t("{n} questions · pass mark {p}%", {
            n: e.questions.length,
            p: e.pass_percent,
          })}
        </p>
        <div className="flex items-center gap-3">
          <Progress
            value={(answered / Math.max(e.questions.length, 1)) * 100}
            className="flex-1"
          />
          <span className="text-sm tabular-nums text-muted-foreground">
            {answered}/{e.questions.length}
          </span>
        </div>
      </div>

      <ol className="space-y-4">
        {e.questions.map((q, index) => (
          <li key={q.id}>
            <Card className="py-0">
              <CardContent className="space-y-3 p-5">
                <p className="font-medium">
                  {index + 1}. {q.question}
                </p>
                <div
                  role="radiogroup"
                  aria-label={q.question}
                  className="grid gap-2 sm:grid-cols-2"
                >
                  {letters.map((letter) => {
                    const chosen = answers[q.id] === letter;
                    return (
                      <button
                        key={letter}
                        type="button"
                        role="radio"
                        aria-checked={chosen}
                        onClick={() =>
                          setAnswers((a) => ({ ...a, [q.id]: letter }))
                        }
                        className={cn(
                          "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                          chosen
                            ? "border-primary bg-primary/10 text-foreground"
                            : "hover:bg-muted",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold uppercase",
                            chosen &&
                              "border-primary bg-primary text-primary-foreground",
                          )}
                        >
                          {letter}
                        </span>
                        {q[`answer_${letter}`]}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>

      <div className="sticky bottom-4 mt-6 flex items-center justify-between gap-3 rounded-xl border bg-background/90 p-3 backdrop-blur">
        <span className="text-sm text-muted-foreground">
          {answered < e.questions.length
            ? t("Unanswered questions count as wrong")
            : t("All questions answered")}
        </span>
        <Button
          disabled={submit.isPending}
          onClick={() =>
            submit.mutate(
              Object.entries(answers).map(([id, answer]) => ({
                question_id: Number(id),
                answer,
              })),
              {
                onSuccess: setResult,
                onError: (error) => toast.error(errorMessage(error)),
              },
            )
          }
        >
          {submit.isPending && <Spinner />}
          {t("Finish the exam")}
        </Button>
      </div>
    </div>
  );
}
