import { Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { formatDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { useResults } from "./content-api";

export function ResultsTab({ courseId }: { courseId: number }) {
  const t = useT();
  const results = useResults(courseId);

  if (results.isPending) return <Skeleton className="h-48 rounded-xl" />;
  if (results.isError)
    return (
      <ErrorState error={results.error} onRetry={() => results.refetch()} />
    );
  if (results.data.length === 0)
    return (
      <EmptyState
        icon={<Trophy />}
        title={t("No exam attempts yet")}
        description={t(
          "Every attempt a student makes shows up here with its score.",
        )}
      />
    );

  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">{t("Student")}</TableHead>
            <TableHead>{t("Exam")}</TableHead>
            <TableHead>{t("Score")}</TableHead>
            <TableHead>{t("Result")}</TableHead>
            <TableHead className="hidden pr-4 md:table-cell">
              {t("Date")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.data.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="pl-4 font-medium">{a.student}</TableCell>
              <TableCell>
                <div>{a.exam}</div>
                <div className="text-xs text-muted-foreground">{a.lesson}</div>
              </TableCell>
              <TableCell className="tabular-nums">
                {a.score_percent}% · {a.correct_count}/
                {a.correct_count + a.wrong_count}
              </TableCell>
              <TableCell>
                <Badge
                  className={
                    a.passed
                      ? "border-transparent bg-emerald-100 text-emerald-800"
                      : "border-transparent bg-rose-100 text-rose-800"
                  }
                >
                  {a.passed ? t("Passed") : t("Not passed")}
                </Badge>
              </TableCell>
              <TableCell className="hidden pr-4 text-muted-foreground md:table-cell">
                {a.finished_at ? formatDate(a.finished_at) : "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
