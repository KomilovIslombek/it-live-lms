import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Pencil, Trash2, UserX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useMe } from "@/features/auth/auth-api";
import { roleListLabel, rolePath } from "@/features/users/roles";
import { ContentHeader } from "@/features/content/content-ui";
import { ProfileView } from "@/features/users/profile-view";
import { useDeleteUser, useSetUserStatus, useUser } from "./admin-api";
import { UserEditDialog } from "./user-edit-dialog";
import { DeleteUserDialog, StatusBadge } from "./users-page";

export function UserPage() {
  const t = useT();
  const navigate = useNavigate();
  const id = Number(useParams().userId);
  const { data: me } = useMe();
  const user = useUser(Number.isInteger(id) ? id : 0);
  const setStatus = useSetUserStatus();
  const deleteUser = useDeleteUser();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (user.isError) {
    return <ErrorState error={user.error} onRetry={() => user.refetch()} />;
  }
  if (!user.data) {
    return (
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const u = user.data;
  const isMe = me?.id === u.id;

  return (
    <>
      <ContentHeader
        title={u.full_name}
        crumbs={[
          { label: t("Users"), to: "/admin/users" },
          { label: t(roleListLabel[u.role]), to: rolePath[u.role] },
          { label: u.full_name },
        ]}
      />
      <ProfileView
        user={u}
        badges={<StatusBadge active={u.status} />}
        actions={
          <>
            <Button onClick={() => setEditing(true)}>
              <Pencil /> {t("Edit")}
            </Button>
            {!isMe && (
              <>
                <Button
                  variant="outline"
                  disabled={setStatus.isPending}
                  onClick={() =>
                    setStatus.mutate(
                      { id: u.id, status: !u.status },
                      {
                        onError: (error) => toast.error(errorMessage(error)),
                      },
                    )
                  }
                >
                  <UserX /> {t(u.status ? "Deactivate" : "Activate")}
                </Button>
                <Button
                  variant="outline"
                  className="text-destructive"
                  onClick={() => setDeleting(true)}
                >
                  <Trash2 /> {t("Delete")}
                </Button>
              </>
            )}
          </>
        }
      />
      <UserEditDialog user={u} open={editing} onOpenChange={setEditing} />
      <DeleteUserDialog
        user={u}
        open={deleting}
        onOpenChange={setDeleting}
        pending={deleteUser.isPending}
        onConfirm={() =>
          deleteUser.mutate(u.id, {
            onSuccess: () => {
              toast.success(t("{name} was deleted", { name: u.full_name }));
              navigate(rolePath[u.role], { replace: true });
            },
            onError: (error) => {
              setDeleting(false);
              toast.error(errorMessage(error));
            },
          })
        }
      />
    </>
  );
}
