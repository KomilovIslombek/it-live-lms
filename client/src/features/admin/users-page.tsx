import { useState } from "react";
import { Link } from "react-router";
import {
  Eye,
  FileSpreadsheet,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/app-shell";
import { PaginationBar } from "@/components/pagination-bar";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/states";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { errorMessage } from "@/lib/api";
import { formatDate, formatPhone } from "@/lib/format";
import { useI18n, useT } from "@/lib/i18n";
import { useMe, type Role } from "@/features/auth/auth-api";
import { UserAvatar } from "@/features/users/user-avatar";
import {
  useDeleteUser,
  useSetUserStatus,
  userQuery,
  useUser,
  useUsers,
  usersExportUrl,
  type UserListItem,
} from "./admin-api";
import { RoleBadge } from "./role-badge";
import { UserFormDialog } from "./user-form-dialog";
import { UserEditDialog } from "./user-edit-dialog";

const LIMIT = 10;
const roles: Role[] = ["admin", "mentor", "assistant", "student"];
const roleLabel: Record<Role, string> = {
  admin: "Admins",
  mentor: "Mentors",
  assistant: "Assistants",
  student: "Students",
};
const roleDescription: Record<Role, string> = {
  admin: "People who manage the whole school.",
  mentor: "Teachers who run courses and review homework.",
  assistant: "Helpers of the mentors.",
  student: "Everyone who studies at the school.",
};
const addLabel: Record<Role, string> = {
  admin: "Add admin",
  mentor: "Add mentor",
  assistant: "Add assistant",
  student: "Add student",
};

type StatusFilter = "all" | "true" | "false";

function isRole(value: string | null): value is Role {
  return roles.includes(value as Role);
}

export function UsersPage({ fixedRole }: { fixedRole?: Role }) {
  const t = useT();
  const { language } = useI18n();
  const [page, setPage] = useState(1);
  const [pickedRole, setPickedRole] = useState<Role | undefined>(undefined);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const [creating, setCreating] = useState(false);

  const role = fixedRole ?? pickedRole;
  const filter = {
    search: debouncedSearch || undefined,
    role,
    status: status === "all" ? undefined : status,
  };
  const users = useUsers({ page, limit: LIMIT, ...filter });
  const filtered = Boolean(debouncedSearch || pickedRole || status !== "all");
  const showCourses = role === "mentor" || role === "student";
  const columns = 6 + (showCourses ? 1 : 0) + (role === "mentor" ? 1 : 0);

  const clearFilters = () => {
    setSearch("");
    setPickedRole(undefined);
    setStatus("all");
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title={fixedRole ? roleLabel[fixedRole] : "Users"}
        description={
          fixedRole
            ? roleDescription[fixedRole]
            : "Admins, mentors, assistants and students of the school."
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <a href={usersExportUrl(filter, language)} download>
                <FileSpreadsheet /> {t("Export to Excel")}
              </a>
            </Button>
            <Button onClick={() => setCreating(true)}>
              <Plus /> {t(fixedRole ? addLabel[fixedRole] : "Add user")}
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder={t("Search by name, phone or email")}
            className="pl-8"
            aria-label={t("Search users")}
          />
        </div>
        {!fixedRole && (
          <Select
            value={pickedRole ?? "all"}
            onValueChange={(value) => {
              setPickedRole(isRole(value) ? value : undefined);
              setPage(1);
            }}
          >
            <SelectTrigger
              className="w-full sm:w-44"
              aria-label={t("Filter by role")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("All roles")}</SelectItem>
              {roles.map((r) => (
                <SelectItem key={r} value={r}>
                  {t(roleLabel[r])}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as StatusFilter);
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-full sm:w-40"
            aria-label={t("Filter by status")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("Any status")}</SelectItem>
            <SelectItem value="true">{t("Active")}</SelectItem>
            <SelectItem value="false">{t("Inactive")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : users.isSuccess && users.data.total === 0 ? (
        filtered ? (
          <EmptyState
            icon={<Search />}
            title={t("No users match")}
            description={t("Try another name, phone or status.")}
            action={
              <Button variant="outline" size="sm" onClick={clearFilters}>
                {t("Clear filters")}
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Users />}
            title={t("No users yet")}
            description={t("Add the first one.")}
            action={
              <Button size="sm" onClick={() => setCreating(true)}>
                <Plus /> {t(fixedRole ? addLabel[fixedRole] : "Add user")}
              </Button>
            }
          />
        )
      ) : (
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{t("Name")}</TableHead>
                <TableHead>{t("Phone")}</TableHead>
                {role === "mentor" && (
                  <TableHead className="hidden lg:table-cell">
                    {t("Job")}
                  </TableHead>
                )}
                {fixedRole ? null : <TableHead>{t("Role")}</TableHead>}
                {showCourses && <TableHead>{t("Courses")}</TableHead>}
                <TableHead>{t("Status")}</TableHead>
                <TableHead className="hidden md:table-cell">
                  {t("Joined")}
                </TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody className={users.isPlaceholderData ? "opacity-60" : ""}>
              {users.isPending
                ? Array.from({ length: 5 }, (_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={columns} className="px-4">
                        <Skeleton className="h-6" />
                      </TableCell>
                    </TableRow>
                  ))
                : users.data.users.map((user) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      showRole={!fixedRole}
                      showJob={role === "mentor"}
                      showCourses={showCourses}
                    />
                  ))}
            </TableBody>
          </Table>
          {users.isSuccess && (
            <div className="border-t px-4 py-3">
              <PaginationBar
                page={page}
                limit={LIMIT}
                total={users.data.total}
                onPageChange={setPage}
              />
            </div>
          )}
        </Card>
      )}

      <UserFormDialog
        open={creating}
        onOpenChange={setCreating}
        role={fixedRole}
      />
    </>
  );
}

export function StatusBadge({ active }: { active: boolean }) {
  const t = useT();
  return active ? (
    <Badge variant="outline" className="gap-1.5">
      <span className="size-1.5 rounded-full bg-emerald-500" />
      {t("Active")}
    </Badge>
  ) : (
    <Badge variant="outline" className="gap-1.5 text-muted-foreground">
      <span className="size-1.5 rounded-full bg-zinc-400" />
      {t("Inactive")}
    </Badge>
  );
}

function UserRow({
  user,
  showRole,
  showJob,
  showCourses,
}: {
  user: UserListItem;
  showRole: boolean;
  showJob: boolean;
  showCourses: boolean;
}) {
  const t = useT();
  const { data: me } = useMe();
  const setStatus = useSetUserStatus();
  const deleteUser = useDeleteUser();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const isMe = me?.id === user.id;
  const queryClient = useQueryClient();

  const openEditor = () =>
    queryClient
      .fetchQuery(userQuery(user.id))
      .then(() => setEditing(true))
      .catch((error: unknown) => toast.error(errorMessage(error)));

  const toggleStatus = () =>
    setStatus.mutate(
      { id: user.id, status: !user.status },
      {
        onSuccess: () =>
          toast.success(
            t(user.status ? "{name} is now inactive" : "{name} is now active", {
              name: user.full_name,
            }),
          ),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );

  return (
    <TableRow>
      <TableCell className="pl-4">
        <Link
          to={`/admin/users/${user.id}`}
          className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <UserAvatar name={user.full_name} src={user.profile_img} />
          <span className="min-w-0">
            <span className="block font-medium hover:underline">
              {user.full_name}
              {isMe && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {t("(you)")}
                </span>
              )}
            </span>
            {user.email && (
              <span className="block truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            )}
          </span>
        </Link>
      </TableCell>
      <TableCell className="tabular-nums">{formatPhone(user.phone)}</TableCell>
      {showJob && (
        <TableCell className="hidden text-muted-foreground lg:table-cell">
          {user.job ?? "—"}
        </TableCell>
      )}
      {showRole && (
        <TableCell>
          <RoleBadge role={user.role} />
        </TableCell>
      )}
      {showCourses && (
        <TableCell className="tabular-nums">{user.courses_count}</TableCell>
      )}
      <TableCell>
        <StatusBadge active={user.status} />
      </TableCell>
      <TableCell className="hidden text-muted-foreground md:table-cell">
        {formatDate(user.created_at)}
      </TableCell>
      <TableCell className="pr-4 text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("Actions for {name}", { name: user.full_name })}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={`/admin/users/${user.id}`}>
                <Eye /> {t("Open profile")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={openEditor}>
              <Pencil /> {t("Edit")}
            </DropdownMenuItem>
            {!isMe && (
              <>
                <DropdownMenuItem
                  onSelect={toggleStatus}
                  disabled={setStatus.isPending}
                >
                  <UserX /> {t(user.status ? "Deactivate" : "Activate")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setConfirmDelete(true)}
                >
                  {t("Delete")}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        {editing && (
          <LoadedEditDialog id={user.id} onClose={() => setEditing(false)} />
        )}
        <DeleteUserDialog
          user={user}
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          pending={deleteUser.isPending}
          onConfirm={() =>
            deleteUser.mutate(user.id, {
              onSuccess: () => {
                setConfirmDelete(false);
                toast.success(
                  t("{name} was deleted", { name: user.full_name }),
                );
              },
              onError: (error) => {
                setConfirmDelete(false);
                toast.error(errorMessage(error));
              },
            })
          }
        />
      </TableCell>
    </TableRow>
  );
}

function LoadedEditDialog({
  id,
  onClose,
}: {
  id: number;
  onClose: () => void;
}) {
  const user = useUser(id);
  if (!user.data) return null;
  return (
    <UserEditDialog
      user={user.data}
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    />
  );
}

export function DeleteUserDialog({
  user,
  open,
  onOpenChange,
  pending,
  onConfirm,
}: {
  user: { full_name: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  onConfirm: () => void;
}) {
  const t = useT();
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("Delete {name}?", { name: user.full_name })}
      description={t(
        "Their account, enrollments and progress are removed. Users with payments can only be deactivated.",
      )}
      confirmLabel={t("Delete user")}
      pending={pending}
      onConfirm={onConfirm}
    />
  );
}
