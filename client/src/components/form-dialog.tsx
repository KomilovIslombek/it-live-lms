import { useEffect, useRef } from "react";
import {
  Controller,
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
  type Resolver,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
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
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Field,
  FieldDescription,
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
import { useT } from "@/lib/i18n";

export interface FieldSpec<T> {
  name: Path<T>;
  label: string;
  kind:
    "text" | "password" | "textarea" | "number" | "file" | "files" | "select";
  placeholder?: string;
  hint?: string;
  accept?: string;
  options?: { value: string; label: string }[];
  half?: boolean;
}

export function FormDialog<T extends FieldValues>({
  open,
  onOpenChange,
  title,
  description,
  schema,
  defaults,
  fields,
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  schema: z.ZodType<T>;
  defaults: DefaultValues<T>;
  fields: FieldSpec<T>[];
  submitLabel: string;
  onSubmit: (values: T) => Promise<unknown>;
}) {
  const t = useT();
  const form = useForm<T>({
    resolver: zodResolver(schema as never) as unknown as Resolver<T>,
    defaultValues: defaults,
  });
  const { errors, isSubmitting } = form.formState;

  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) form.reset(defaults);
    wasOpen.current = open;
  }, [open, form, defaults]);

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch (error) {
      applyServerErrors(
        error,
        form.setError,
        fields.map((f) => f.name),
      );
    }
  });

  const rootError = (
    errors.root as { server?: { message?: string } } | undefined
  )?.server?.message;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form id="form-dialog" onSubmit={submit} noValidate>
          <FieldGroup className="grid grid-cols-2 gap-4">
            {rootError && (
              <Alert variant="destructive" className="col-span-2">
                <AlertDescription>{rootError}</AlertDescription>
              </Alert>
            )}
            {fields.map((spec) => {
              const error = (errors as Record<string, { message?: string }>)[
                spec.name
              ];
              const id = `fd-${spec.name}`;
              return (
                <Field
                  key={spec.name}
                  data-invalid={!!error}
                  className={spec.half ? "col-span-1" : "col-span-2"}
                >
                  <FieldLabel htmlFor={id}>{spec.label}</FieldLabel>
                  {spec.kind === "textarea" ? (
                    <Textarea
                      id={id}
                      rows={4}
                      placeholder={spec.placeholder}
                      aria-invalid={!!error}
                      {...form.register(spec.name)}
                    />
                  ) : spec.kind === "select" ? (
                    <Controller
                      control={form.control}
                      name={spec.name}
                      render={({ field }) => (
                        <Select
                          value={field.value as string}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger id={id} className="w-full">
                            <SelectValue placeholder={spec.placeholder} />
                          </SelectTrigger>
                          <SelectContent>
                            {spec.options?.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  ) : spec.kind === "file" || spec.kind === "files" ? (
                    <Controller
                      control={form.control}
                      name={spec.name}
                      render={({ field }) => (
                        <Input
                          id={id}
                          type="file"
                          accept={spec.accept}
                          multiple={spec.kind === "files"}
                          aria-invalid={!!error}
                          onChange={(event) => {
                            const list = [...(event.target.files ?? [])];
                            field.onChange(
                              spec.kind === "files" ? list : (list[0] ?? null),
                            );
                          }}
                        />
                      )}
                    />
                  ) : (
                    <Input
                      id={id}
                      type={spec.kind === "password" ? "password" : undefined}
                      autoComplete={
                        spec.kind === "password" ? "new-password" : undefined
                      }
                      inputMode={spec.kind === "number" ? "numeric" : undefined}
                      placeholder={spec.placeholder}
                      aria-invalid={!!error}
                      {...form.register(spec.name)}
                    />
                  )}
                  {spec.hint && (
                    <FieldDescription>{spec.hint}</FieldDescription>
                  )}
                  <FieldError
                    errors={[
                      error?.message
                        ? { message: t(error.message) }
                        : undefined,
                    ]}
                  />
                </Field>
              );
            })}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("Cancel")}
          </Button>
          <Button type="submit" form="form-dialog" disabled={isSubmitting}>
            {isSubmitting && <Spinner />}
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
