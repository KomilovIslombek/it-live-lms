import { useState } from "react";
import { MessagesSquare } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorState } from "@/components/states";
import { ApiError, errorMessage } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useMe } from "@/features/auth/auth-api";
import {
  useAskQuestion,
  useDeleteQuestion,
  useLessonQuestions,
} from "./qa-api";
import { QuestionItem } from "./question-item";

export function LessonQa({ lessonId }: { lessonId: number }) {
  const t = useT();
  const { data: me } = useMe();
  const questions = useLessonQuestions(lessonId);
  const ask = useAskQuestion(lessonId);
  const remove = useDeleteQuestion("student");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (text.trim().length < 3) {
      setError(t("Write at least 3 characters"));
      return;
    }
    setError(null);
    ask.mutate(text.trim(), {
      onSuccess: () => {
        setText("");
        toast.success(t("Question sent. Your mentor will answer here."));
      },
      onError: (err) => {
        const field =
          err instanceof ApiError ? err.details?.question?.[0] : undefined;
        setError(field ? t(field) : errorMessage(err));
      },
    });
  };

  return (
    <div className="space-y-4">
      <Card className="py-0">
        <CardContent className="space-y-3 p-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("Ask your mentor about this lesson")}
            maxLength={5000}
            rows={3}
            aria-invalid={error !== null}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end">
            <Button onClick={submit} disabled={ask.isPending}>
              {ask.isPending && <Spinner />}
              {t("Ask a question")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {questions.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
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
          title={t("No questions yet")}
          description={t(
            "Ask the first one. Every student of the course sees the answer.",
          )}
        />
      ) : (
        questions.data.map((q) => (
          <Card key={q.id} className="py-0">
            <CardContent className="p-4">
              <QuestionItem
                question={q}
                actions={
                  q.user_id === me?.id && q.answer === null ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      disabled={remove.isPending}
                      onClick={() =>
                        remove.mutate(q.id, {
                          onSuccess: () => toast.success(t("Question deleted")),
                          onError: (err) => toast.error(errorMessage(err)),
                        })
                      }
                    >
                      {t("Delete")}
                    </Button>
                  ) : undefined
                }
              />
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
