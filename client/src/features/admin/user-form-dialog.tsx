import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { applyServerErrors } from "@/lib/form-errors";
import { useCreateUser } from "./admin-api";
import { useT } from "@/lib/i18n";
import type { Role } from "@/features/auth/auth-api";

const userSchema = z.object({
  full_name: z.string().trim().min(1, "Enter the full name").max(255),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+998\d{9}$/, "Use +998 followed by 9 digits")),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .max(72, "At most 72 characters"),
  role: z.enum(["admin", "mentor", "assistant", "student"]),
  email: z
    .string()
    .trim()
    .transform((value) => (value === "" ? null : value.toLowerCase()))
    .pipe(z.email("Enter a valid email").nullable()),
});

const fields = ["full_name", "phone", "password", "role", "email"] as const;

const defaults: z.input<typeof userSchema> = {
  full_name: "",
  phone: "+998",
  password: "",
  role: "student",
  email: "",
};

export function UserFormDialog({
  open,
  onOpenChange,
  role,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role;
}) {
  const t = useT();
  const createUser = useCreateUser();
  const form = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: defaults,
  });
  const { errors } = form.formState;

  useEffect(() => {
    if (open) form.reset({ ...defaults, role: role ?? "student" });
  }, [open, form, role]);

  const onSubmit = form.handleSubmit((values) =>
    createUser.mutate(values, {
      onSuccess: ({ user }) => {
        toast.success(`${user.full_name} was added as ${user.role}`);
        onOpenChange(false);
      },
      onError: (error) => applyServerErrors(error, form.setError, fields),
    }),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("Add user")}</DialogTitle>
          <DialogDescription>
            {t("They sign in with this phone number and password.")}
          </DialogDescription>
        </DialogHeader>

        <form id="user-form" onSubmit={onSubmit} noValidate>
          <FieldGroup>
            {errors.root?.server && (
              <Alert variant="destructive">
                <AlertDescription>
                  {errors.root.server.message}
                </AlertDescription>
              </Alert>
            )}
            <Field data-invalid={!!errors.full_name}>
              <FieldLabel htmlFor="full_name">{t("Full name")}</FieldLabel>
              <Input
                id="full_name"
                aria-invalid={!!errors.full_name}
                {...form.register("full_name")}
              />
              <FieldError errors={[errors.full_name]} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.phone}>
                <FieldLabel htmlFor="new-phone">{t("Phone")}</FieldLabel>
                <Input
                  id="new-phone"
                  type="tel"
                  aria-invalid={!!errors.phone}
                  {...form.register("phone")}
                />
                <FieldError errors={[errors.phone]} />
              </Field>
              <Field data-invalid={!!errors.role}>
                <FieldLabel htmlFor="role">{t("Role")}</FieldLabel>
                <Controller
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="role" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">{t("Student")}</SelectItem>
                        <SelectItem value="mentor">{t("Mentor")}</SelectItem>
                        <SelectItem value="assistant">
                          {t("Assistant")}
                        </SelectItem>
                        <SelectItem value="admin">{t("Admin")}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.role]} />
              </Field>
            </div>
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="new-password">{t("Password")}</FieldLabel>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={!!errors.password}
                {...form.register("password")}
              />
              <FieldError errors={[errors.password]} />
            </Field>
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="email">
                {t("Email")}{" "}
                <span className="text-muted-foreground">{t("(optional)")}</span>
              </FieldLabel>
              <Input
                id="email"
                type="email"
                aria-invalid={!!errors.email}
                {...form.register("email")}
              />
              <FieldError errors={[errors.email]} />
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("Cancel")}
          </Button>
          <Button
            type="submit"
            form="user-form"
            disabled={createUser.isPending}
          >
            {createUser.isPending && <Spinner />}
            {t("Add user")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
