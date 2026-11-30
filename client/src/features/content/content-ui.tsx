import { Fragment, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { errorMessage } from "@/lib/api";
import { useT } from "@/lib/i18n";
import type { StoredFile } from "./content-api";

export interface Crumb {
  label: string;
  to?: string;
}

export function ContentHeader({
  title,
  crumbs,
  actions,
}: {
  title: string;
  crumbs: Crumb[];
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-2">
        <h1 className="truncate text-2xl font-semibold tracking-tight">
          {title}
        </h1>
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
        >
          {crumbs.map((crumb, index) => (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 && (
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-muted-foreground/50"
                />
              )}
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-medium">{crumb.label}</span>
              )}
            </Fragment>
          ))}
        </nav>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AddButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label?: string;
}) {
  const t = useT();
  return (
    <Button
      onClick={onClick}
      className="bg-emerald-500 text-white hover:bg-emerald-600"
    >
      <Plus /> {label ?? t("Add")}
    </Button>
  );
}

export function FileChips({ files }: { files: StoredFile[] }) {
  const t = useT();
  if (files.length === 0)
    return (
      <span className="text-sm text-muted-foreground">{t("No files")}</span>
    );
  return (
    <div className="flex flex-wrap gap-1.5">
      {files.map((file) => (
        <a
          key={file.id}
          href={file.file_path}
          target="_blank"
          rel="noreferrer"
          download={file.file_name}
          className="inline-flex max-w-52 items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted"
        >
          <FileText className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">{file.file_name}</span>
        </a>
      ))}
    </div>
  );
}

export function RowActions({
  onEdit,
  onDelete,
  deleteTitle,
  deleteDescription,
  pending,
}: {
  onEdit?: () => void;
  onDelete: () => Promise<unknown>;
  deleteTitle: string;
  deleteDescription: string;
  pending?: boolean;
}) {
  const t = useT();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="flex justify-end gap-1">
      {onEdit && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onEdit}
          aria-label={t("Edit")}
        >
          <Pencil />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setConfirm(true)}
        aria-label={t("Delete")}
      >
        <Trash2 />
      </Button>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={deleteTitle}
        description={deleteDescription}
        confirmLabel={t("Delete")}
        pending={!!pending}
        onConfirm={() =>
          onDelete()
            .then(() => {
              setConfirm(false);
              toast.success(t("Deleted"));
            })
            .catch((error: unknown) => {
              setConfirm(false);
              toast.error(errorMessage(error));
            })
        }
      />
    </div>
  );
}
