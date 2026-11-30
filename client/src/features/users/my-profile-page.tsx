import { useMemo, useState } from "react";
import { KeyRound, Pencil } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/app-shell";
import { ErrorState } from "@/components/states";
import { FormDialog, type FieldSpec } from "@/components/form-dialog";
import { useT } from "@/lib/i18n";
import {
  profileDefaults,
  profileFields,
  profileSchema,
  toProfileFormData,
  type ProfileValues,
} from "./profile-form";
import { ProfileView } from "./profile-view";
import {
  useChangePassword,
  useMyProfile,
  useUpdateProfile,
} from "./profile-api";

const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Enter your current password"),
    new_password: z
      .string()
      .min(8, "At least 8 characters")
      .max(72, "At most 72 characters"),
    repeat_password: z.string(),
  })
  .refine((v) => v.new_password === v.repeat_password, {
    path: ["repeat_password"],
    message: "The passwords don't match",
  });
type PasswordValues = z.infer<typeof passwordSchema>;

const passwordDefaults: PasswordValues = {
  current_password: "",
  new_password: "",
  repeat_password: "",
};

export function MyProfilePage() {
  const t = useT();
  const profile = useMyProfile();
  const update = useUpdateProfile();
  const changePassword = useChangePassword();
  const [editing, setEditing] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const fields = useMemo(() => profileFields<ProfileValues>(t), [t]);
  const passwordFields = useMemo<FieldSpec<PasswordValues>[]>(
    () => [
      {
        name: "current_password",
        label: t("Current password"),
        kind: "password",
      },
      { name: "new_password", label: t("New password"), kind: "password" },
      {
        name: "repeat_password",
        label: t("Repeat the new password"),
        kind: "password",
      },
    ],
    [t],
  );
  const defaults = useMemo(
    () => (profile.data ? profileDefaults(profile.data) : null),
    [profile.data],
  );

  return (
    <>
      <PageHeader
        title="My profile"
        description="How you appear to students, mentors and admins."
      />
      {profile.isError ? (
        <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
      ) : !profile.data || !defaults ? (
        <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
          <Skeleton className="h-96" />
          <Skeleton className="h-64" />
        </div>
      ) : (
        <>
          <ProfileView
            user={profile.data}
            actions={
              <>
                <Button onClick={() => setEditing(true)}>
                  <Pencil /> {t("Edit profile")}
                </Button>
                <Button variant="outline" onClick={() => setPasswordOpen(true)}>
                  <KeyRound /> {t("Change password")}
                </Button>
              </>
            }
          />
          <FormDialog
            open={editing}
            onOpenChange={setEditing}
            title={t("Edit profile")}
            description={t(
              "Your phone number is your login; an admin can change it.",
            )}
            schema={profileSchema}
            defaults={defaults}
            fields={fields}
            submitLabel={t("Save")}
            onSubmit={async (values) => {
              await update.mutateAsync(toProfileFormData(values));
              toast.success(t("Changes saved"));
            }}
          />
          <FormDialog
            open={passwordOpen}
            onOpenChange={setPasswordOpen}
            title={t("Change password")}
            description={t("You stay signed in on this device.")}
            schema={passwordSchema}
            defaults={passwordDefaults}
            fields={passwordFields}
            submitLabel={t("Change password")}
            onSubmit={async ({ current_password, new_password }) => {
              await changePassword.mutateAsync({
                current_password,
                new_password,
              });
              toast.success(t("Password changed"));
            }}
          />
        </>
      )}
    </>
  );
}
