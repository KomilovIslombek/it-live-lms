import { useMemo } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { FormDialog, type FieldSpec } from "@/components/form-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useT } from "@/lib/i18n";
import { meQueryKey, useMe } from "@/features/auth/auth-api";
import {
  profileDefaults,
  profileFields,
  profileShape,
  toProfileFormData,
} from "@/features/users/profile-form";
import { adminKeys, useUpdateUser, type UserDetails } from "./admin-api";

const editUserSchema = z.object({
  ...profileShape,
  phone: z
    .string()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+998\d{9}$/, "Use +998 followed by 9 digits")),
  role: z.enum(["admin", "mentor", "assistant", "student"]),
  password: z
    .string()
    .refine(
      (value) => value === "" || (value.length >= 8 && value.length <= 72),
      "At least 8 characters",
    ),
});
type EditUserValues = z.infer<typeof editUserSchema>;

export function UserEditDialog({
  user,
  open,
  onOpenChange,
}: {
  user: UserDetails;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useT();
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const update = useUpdateUser(user.id);
  const isMe = me?.id === user.id;

  const defaults = useMemo<EditUserValues>(
    () => ({
      ...profileDefaults(user),
      phone: user.phone ?? "+998",
      role: user.role,
      password: "",
    }),
    [user],
  );

  const fields = useMemo<FieldSpec<EditUserValues>[]>(() => {
    const [name, ...rest] = profileFields<EditUserValues>(t);
    const account: FieldSpec<EditUserValues>[] = [
      { name: "phone", label: t("Phone"), kind: "text", half: true },
      ...(isMe
        ? []
        : [
            {
              name: "role",
              label: t("Role"),
              kind: "select",
              half: true,
              options: [
                { value: "student", label: t("Student") },
                { value: "mentor", label: t("Mentor") },
                { value: "assistant", label: t("Assistant") },
                { value: "admin", label: t("Admin") },
              ],
            } satisfies FieldSpec<EditUserValues>,
          ]),
      {
        name: "password",
        label: t("New password"),
        kind: "password",
        half: isMe,
        hint: t("Leave empty to keep the current password."),
      },
    ];
    return [name!, ...account, ...rest];
  }, [t, isMe]);

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("Edit user")}
      description={user.full_name}
      schema={editUserSchema}
      defaults={defaults}
      fields={fields}
      submitLabel={t("Save")}
      onSubmit={async (values) => {
        const { role, ...rest } = values;
        const { user: saved } = await update.mutateAsync(
          toProfileFormData(isMe ? rest : { ...rest, role }),
        );
        queryClient.setQueryData(adminKeys.user(user.id), saved);
        if (isMe) await queryClient.invalidateQueries({ queryKey: meQueryKey });
        toast.success(t("Changes saved"));
      }}
    />
  );
}
