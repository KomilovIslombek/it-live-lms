import type { ReactNode } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Mail,
  Phone,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatPhone } from "@/lib/format";
import { useT } from "@/lib/i18n";
import type { Role } from "@/features/auth/auth-api";
import { RoleBadge } from "@/features/admin/role-badge";
import { UserAvatar } from "./user-avatar";
import { socialHref, type SocialKind } from "./profile-form";

export interface ProfileData {
  full_name: string;
  role: Role;
  status: boolean;
  phone: string | null;
  email: string | null;
  profile_img: string | null;
  job: string | null;
  experience: number | null;
  info: string | null;
  courses_count: number;
  created_at: string;
  telegram: string | null;
  instagram: string | null;
  linkedin: string | null;
  github: string | null;
  facebook: string | null;
  website: string | null;
}

const socials: { kind: SocialKind; label: string }[] = [
  { kind: "telegram", label: "Telegram" },
  { kind: "instagram", label: "Instagram" },
  { kind: "linkedin", label: "LinkedIn" },
  { kind: "github", label: "GitHub" },
  { kind: "facebook", label: "Facebook" },
  { kind: "website", label: "Website" },
];

export function ProfileView({
  user,
  badges,
  actions,
}: {
  user: ProfileData;
  badges?: ReactNode;
  actions?: ReactNode;
}) {
  const t = useT();
  const links = socials.filter((s) => user[s.kind]);
  const coursesLabel =
    user.role === "mentor"
      ? "Courses they teach"
      : user.role === "student"
        ? "Courses enrolled"
        : null;

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 text-center">
          <UserAvatar
            name={user.full_name}
            src={user.profile_img}
            className="size-28"
            large
          />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">{user.full_name}</h2>
            <div className="flex flex-wrap justify-center gap-2">
              <RoleBadge role={user.role} />
              {badges}
            </div>
          </div>
          <dl className="w-full space-y-3 border-t pt-4 text-left text-sm">
            <Row icon={<Phone />} label={t("Phone")}>
              {formatPhone(user.phone)}
            </Row>
            <Row icon={<Mail />} label={t("Email")}>
              {user.email ?? "—"}
            </Row>
            {user.job && (
              <Row icon={<BriefcaseBusiness />} label={t("Job")}>
                {user.job}
              </Row>
            )}
            <Row icon={<CalendarDays />} label={t("Joined")}>
              {formatDate(user.created_at)}
            </Row>
          </dl>
          {actions && (
            <div className="flex w-full flex-wrap justify-center gap-2 border-t pt-4">
              {actions}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid content-start gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {coursesLabel && (
            <Stat
              icon={<BookOpen />}
              value={user.courses_count}
              label={t(coursesLabel)}
            />
          )}
          {user.experience !== null && (
            <Stat
              icon={<BriefcaseBusiness />}
              value={user.experience}
              label={t("Years of experience")}
            />
          )}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{t("About")}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {user.info || t("Nothing written yet.")}
          </CardContent>
        </Card>
        {links.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("Links")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {links.map((s) => (
                <a
                  key={s.kind}
                  href={socialHref(s.kind, user[s.kind]!)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
                >
                  {s.label}
                </a>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function Row({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
      {icon}
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate font-medium tabular-nums">{children}</dd>
      </div>
    </div>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: number;
  label: string;
}) {
  return (
    <Card className="py-5">
      <CardContent className="flex items-center gap-4">
        <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-5">
          {icon}
        </span>
        <div>
          <div className="text-2xl font-semibold tabular-nums">{value}</div>
          <div className="text-sm text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}
