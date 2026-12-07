import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ListChecks,
  MessageSquareText,
  PlayCircle,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { FileChips } from "@/features/content/content-ui";
import { StatusBadge } from "@/features/content/homework-tab";
import { LessonQa } from "@/features/qa/lesson-qa";
import {
  useMyCourse,
  useMyLesson,
  useMySubmissions,
  useSubmitHomework,
  useToggleLesson,
  type MyLessonDetails,
} from "./student-api";

export function StudentLessonPage() {
  const t = useT();
  const lessonId = Number(useParams().lessonId);
  const lesson = useMyLesson(lessonId);
  const course = useMyCourse(lesson.data?.course_id ?? 0);
  const toggle = useToggleLesson(lesson.data?.course_id ?? 0);

  if (lesson.isPending) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Skeleton className="aspect-video rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }
  if (lesson.isError)
    return <ErrorState error={lesson.error} onRetry={() => lesson.refetch()} />;

  const l = lesson.data;

  return (
    <>
      <Button variant="ghost" size="sm" className="mb-4 -ml-2" asChild>
        <Link to={`/student/courses/${l.course_id}`}>
          <ArrowLeft /> {course.data?.title ?? t("Back to the course")}
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          {l.video_url ? (
            <video
              key={l.id}
              src={l.video_url}
              controls
              preload="metadata"
              className="aspect-video w-full rounded-xl bg-black"
            />
          ) : (
            <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
              {t("This lesson has no video yet")}
            </div>
          )}

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight">
                {l.title}
              </h1>
              <p className="text-sm whitespace-pre-line text-muted-foreground">
                {l.description}
              </p>
            </div>
            <Button
              variant={l.completed ? "outline" : "default"}
              disabled={toggle.isPending}
              onClick={() =>
                toggle.mutate(
                  { lessonId: l.id, done: !l.completed },
                  {
                    onSuccess: () => lesson.refetch(),
                    onError: (error) => toast.error(errorMessage(error)),
                  },
                )
              }
            >
              {l.completed ? (
                <CheckCircle2 className="text-emerald-600" />
              ) : (
                <Circle />
              )}
              {l.completed ? t("Done") : t("Mark as done")}
            </Button>
          </div>

          <Tabs defaultValue="materials">
            <TabsList className="flex-wrap group-data-horizontal/tabs:h-auto">
              <TabsTrigger value="materials">
                {t("Materials")} ({l.materials.length})
              </TabsTrigger>
              <TabsTrigger value="tasks">
                {t("Tasks")} ({l.exercises.length})
              </TabsTrigger>
              <TabsTrigger value="exams">
                {t("Exams")} ({l.exams.length})
              </TabsTrigger>
              <TabsTrigger value="qa">{t("Q&A")}</TabsTrigger>
            </TabsList>
            <TabsContent value="materials" className="mt-4 space-y-3">
              {l.materials.length === 0 ? (
                <EmptyState
                  icon={<PlayCircle />}
                  title={t("No materials yet")}
                  description={t(
                    "Your mentor hasn't added materials to this lesson.",
                  )}
                />
              ) : (
                l.materials.map((m) => (
                  <Card key={m.id} className="py-0">
                    <CardContent className="space-y-3 p-4">
                      <p className="text-sm whitespace-pre-line">
                        {m.description}
                      </p>
                      <FileChips files={m.files} />
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
            <TabsContent value="tasks" className="mt-4 space-y-3">
              {l.exercises.length === 0 ? (
                <EmptyState
                  icon={<ListChecks />}
                  title={t("No tasks yet")}
                  description={t("Tasks for this lesson will show up here.")}
                />
              ) : (
                l.exercises.map((x) => <TaskCard key={x.id} exercise={x} />)
              )}
            </TabsContent>
            <TabsContent value="exams" className="mt-4 space-y-3">
              {l.exams.length === 0 ? (
                <EmptyState
                  icon={<Trophy />}
                  title={t("No exams yet")}
                  description={t("Exams for this lesson will show up here.")}
                />
              ) : (
                l.exams.map((e) => (
                  <Card key={e.id} className="py-0">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <div className="font-medium">{e.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {t("{n} questions · pass mark {p}%", {
                            n: e.questions_count,
                            p: e.pass_percent,
                          })}
                          {e.my_attempts > 0 &&
                            ` · ${t("{n} attempts", { n: e.my_attempts })}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {e.passed && (
                          <Badge className="border-transparent bg-emerald-100 text-emerald-800">
                            {t("Passed")}
                          </Badge>
                        )}
                        <Button
                          asChild
                          size="sm"
                          disabled={e.questions_count === 0}
                        >
                          <Link to={`/student/exams/${e.id}`}>
                            {e.my_attempts > 0
                              ? t("Try again")
                              : t("Start the exam")}
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
            <TabsContent value="qa" className="mt-4">
              <LessonQa lessonId={l.id} />
            </TabsContent>
          </Tabs>
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>{t("Course lessons")}</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[70svh] space-y-4 overflow-y-auto">
            {course.isPending ? (
              <Skeleton className="h-40" />
            ) : (
              course.data?.sections.map((section) => (
                <div key={section.id} className="space-y-1">
                  <div className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {section.title}
                  </div>
                  {section.lessons.map((item) => (
                    <Link
                      key={item.id}
                      to={`/student/lessons/${item.id}`}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted",
                        item.id === l.id &&
                          "bg-primary/10 font-medium text-primary",
                      )}
                    >
                      {item.completed ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="truncate">{item.title}</span>
                    </Link>
                  ))}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function TaskCard({
  exercise,
}: {
  exercise: MyLessonDetails["exercises"][number];
}) {
  const t = useT();
  const [answer, setAnswer] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [inputKey, setInputKey] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const submit = useSubmitHomework(exercise.id);
  const history = useMySubmissions(exercise.id, showHistory);
  const last = exercise.last_submission;

  const send = () => {
    const form = new FormData();
    if (answer.trim()) form.set("answer", answer.trim());
    files.forEach((file) => form.append("files", file));
    submit.mutate(form, {
      onSuccess: () => {
        toast.success(t("Sent for review"));
        setAnswer("");
        setFiles([]);
        setInputKey((k) => k + 1);
      },
      onError: (error) => toast.error(errorMessage(error)),
    });
  };

  return (
    <Card className="py-0">
      <CardContent className="space-y-4 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="font-medium whitespace-pre-line">{exercise.title}</p>
          {last && (
            <div className="flex items-center gap-2">
              {last.score !== null && (
                <span className="text-sm font-semibold tabular-nums">
                  {last.score}/100
                </span>
              )}
              <StatusBadge status={last.status} />
            </div>
          )}
        </div>
        <FileChips files={exercise.files} />
        {last?.feedback && (
          <p className="flex gap-2 rounded-lg bg-muted/60 p-3 text-sm">
            <MessageSquareText className="mt-0.5 size-4 shrink-0" />
            {last.feedback}
          </p>
        )}

        {last?.status !== "accepted" && (
          <div className="space-y-2 rounded-lg border border-dashed p-3">
            <Textarea
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder={t("Your answer, a link to your code or a comment")}
              rows={3}
              aria-label={t("Your answer")}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Input
                key={inputKey}
                type="file"
                multiple
                className="max-w-xs"
                onChange={(event) => setFiles([...(event.target.files ?? [])])}
                aria-label={t("Attach files")}
              />
              <Button
                onClick={send}
                disabled={
                  submit.isPending || (!answer.trim() && files.length === 0)
                }
                className="ml-auto"
              >
                {submit.isPending && <Spinner />}
                {last ? t("Send again") : t("Send for review")}
              </Button>
            </div>
          </div>
        )}

        {last && (
          <div>
            <Button
              variant="link"
              size="sm"
              className="px-0"
              onClick={() => setShowHistory((v) => !v)}
            >
              {showHistory
                ? t("Hide my submissions")
                : t("Show my submissions")}
            </Button>
            {showHistory && (
              <ul className="mt-2 space-y-2">
                {history.isPending ? (
                  <Skeleton className="h-16" />
                ) : (
                  history.data?.map((s) => (
                    <li
                      key={s.id}
                      className="space-y-2 rounded-lg bg-muted/40 p-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          {formatDate(s.created_at)}
                        </span>
                        <StatusBadge status={s.status} />
                      </div>
                      {s.answer && (
                        <p className="whitespace-pre-line">{s.answer}</p>
                      )}
                      {s.files.length > 0 && <FileChips files={s.files} />}
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
