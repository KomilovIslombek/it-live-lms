import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { UserAvatar } from "@/features/users/user-avatar";
import type { LessonQuestion } from "./qa-api";

export function QuestionItem({
  question: q,
  showLesson = false,
  actions,
}: {
  question: LessonQuestion;
  showLesson?: boolean;
  actions?: ReactNode;
}) {
  const t = useT();
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <UserAvatar name={q.student} src={q.student_img} />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium">{q.student}</span>
            <span className="text-xs text-muted-foreground">
              {formatDate(q.created_at)}
              {showLesson && ` · ${q.lesson}`}
            </span>
            {q.answer === null && (
              <Badge className="border-transparent bg-amber-100 text-amber-800">
                {t("Waiting for an answer")}
              </Badge>
            )}
          </div>
          <p className="text-sm whitespace-pre-line">{q.question}</p>
        </div>
      </div>

      {q.answer !== null && (
        <div className="ml-12 flex items-start gap-3 rounded-lg bg-muted/60 p-3">
          <UserAvatar
            name={q.answerer ?? "?"}
            src={q.answerer_img}
            className="size-7"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {q.answerer ?? t("Deleted user")}
              </span>
              {q.answered_at && <span>{formatDate(q.answered_at)}</span>}
            </div>
            <p className="text-sm whitespace-pre-line">{q.answer}</p>
          </div>
        </div>
      )}

      {actions && <div className="flex justify-end gap-2">{actions}</div>}
    </div>
  );
}
