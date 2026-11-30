import { GraduationCap } from "lucide-react";
import { Link } from "react-router";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContentHeader } from "@/features/content/content-ui";
import { EmptyState, ErrorState } from "@/components/states";
import { formatDate, formatPrice } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { useCourses, useStats, useUsers } from "./admin-api";
import { RoleBadge } from "./role-badge";

export function DashboardPage() {
  const t = useT();
  const stats = useStats();

  const cards = stats.data
    ? [
        {
          value: stats.data.users.by_role.admin ?? 0,
          label: t("Total administrators"),
        },
        {
          value: stats.data.users.by_role.mentor ?? 0,
          label: t("Total mentors"),
        },
        {
          value: stats.data.users.by_role.assistant ?? 0,
          label: t("Total assistants"),
        },
        {
          value: stats.data.users.by_role.student ?? 0,
          label: t("Total students"),
        },
        { value: stats.data.courses.total, label: t("Total courses") },
      ]
    : [];

  return (
    <>
      <ContentHeader
        title={t("Dashboard")}
        crumbs={[{ label: t("Control panel") }]}
      />

      {stats.isError ? (
        <ErrorState error={stats.error} onRetry={() => stats.refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {stats.isPending
            ? Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-[94px] rounded-xl" />
              ))
            : cards.map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl bg-card px-5 py-5 shadow-xs ring-1 ring-black/5"
                >
                  <div className="text-2xl font-semibold tabular-nums">
                    {card.value.toLocaleString("en-US")}
                  </div>
                  <div className="mt-1.5 text-[15px]">{card.label}</div>
                </div>
              ))}
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <RecentUsers />
        <RecentCourses />
      </div>
    </>
  );
}

function RecentUsers() {
  const t = useT();
  const users = useUsers({ page: 1, limit: 5 });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Newest users")}</CardTitle>
        <CardDescription>{t("The last accounts created")}</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/users">{t("View all")}</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {users.isPending ? (
          <ListSkeleton />
        ) : users.isError ? (
          <ErrorState error={users.error} onRetry={() => users.refetch()} />
        ) : (
          <ul className="divide-y">
            {users.data.users.map((user) => (
              <li
                key={user.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">
                    {user.full_name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(user.created_at)}
                  </div>
                </div>
                <RoleBadge role={user.role} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function RecentCourses() {
  const t = useT();
  const courses = useCourses({ page: 1, limit: 5 });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Newest courses")}</CardTitle>
        <CardDescription>{t("The last courses added")}</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/courses">{t("View all")}</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {courses.isPending ? (
          <ListSkeleton />
        ) : courses.isError ? (
          <ErrorState error={courses.error} onRetry={() => courses.refetch()} />
        ) : courses.data.courses.length === 0 ? (
          <EmptyState
            icon={<GraduationCap />}
            title={t("No courses yet")}
            description={t("Courses you create show up here.")}
            action={
              <Button size="sm" asChild>
                <Link to="/admin/courses">{t("Create a course")}</Link>
              </Button>
            }
          />
        ) : (
          <ul className="divide-y">
            {courses.data.courses.map((course) => (
              <li key={course.id}>
                <Link
                  to={`/admin/courses/${course.id}`}
                  className="flex items-center gap-3 py-2.5 hover:text-primary"
                >
                  <img
                    src={course.banner}
                    alt=""
                    className="size-10 shrink-0 rounded-md bg-muted object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {course.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t("{n} students", { n: course.students_count })} ·{" "}
                      {formatPrice(course.price)}
                    </div>
                  </div>
                  {!course.status && (
                    <Badge variant="outline">{t("Hidden")}</Badge>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-10" />
      ))}
    </div>
  );
}
