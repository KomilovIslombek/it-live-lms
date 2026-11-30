import { Link } from "react-router";
import { Compass, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/states";
import { useLogout } from "@/features/auth/auth-api";
import { useT } from "@/lib/i18n";

export function NotFoundPage() {
  const t = useT();
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <EmptyState
        icon={<Compass />}
        title={t("Page not found")}
        description={t("This address doesn't exist.")}
        action={
          <Button asChild size="sm">
            <Link to="/">{t("Go home")}</Link>
          </Button>
        }
      />
    </div>
  );
}

export function NoPanelPage() {
  const t = useT();
  const logout = useLogout();
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <EmptyState
        icon={<ShieldQuestion />}
        title={t("No panel for your role yet")}
        description={t(
          "The assistant panel isn't built yet. Ask an admin for another role.",
        )}
        action={
          <Button
            size="sm"
            variant="outline"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            {t("Log out")}
          </Button>
        }
      />
    </div>
  );
}
