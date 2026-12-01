import { z } from "zod";
import type { FieldSpec } from "@/components/form-dialog";

const text = z.string().trim().max(255, "At most 255 characters");

export const profileShape = {
  full_name: z.string().trim().min(1, "Enter the full name").max(255),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email",
    ),
  job: text,
  experience: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\d{1,2}$/.test(value),
      "Use a whole number of years",
    ),
  info: z.string().trim(),
  telegram: text,
  instagram: text,
  linkedin: text,
  github: text,
  facebook: text,
  website: text,
  profile_img: z.instanceof(File).nullable(),
};

export const profileSchema = z.object(profileShape);
export type ProfileValues = z.infer<typeof profileSchema>;

export interface ProfileSource {
  full_name: string;
  email: string | null;
  job: string | null;
  experience: number | null;
  info: string | null;
  telegram: string | null;
  instagram: string | null;
  linkedin: string | null;
  github: string | null;
  facebook: string | null;
  website: string | null;
}

export function profileDefaults(user: ProfileSource): ProfileValues {
  return {
    full_name: user.full_name,
    email: user.email ?? "",
    job: user.job ?? "",
    experience: user.experience === null ? "" : String(user.experience),
    info: user.info ?? "",
    telegram: user.telegram ?? "",
    instagram: user.instagram ?? "",
    linkedin: user.linkedin ?? "",
    github: user.github ?? "",
    facebook: user.facebook ?? "",
    website: user.website ?? "",
    profile_img: null,
  };
}

export function profileFields<T extends ProfileValues>(
  t: (key: string) => string,
): FieldSpec<T>[] {
  const f = (
    name: keyof ProfileValues,
    label: string,
    rest: Partial<FieldSpec<T>> = {},
  ) => ({ name, label: t(label), kind: "text", ...rest }) as FieldSpec<T>;
  return [
    f("full_name", "Full name"),
    f("email", "Email", { half: true }),
    f("job", "Job", { half: true, placeholder: t("e.g. Frontend developer") }),
    f("experience", "Experience (years)", { half: true, kind: "number" }),
    f("profile_img", "Photo", {
      half: true,
      kind: "file",
      accept: ".jpg,.jpeg,.png,.webp",
      hint: t("JPG, PNG or WebP, up to 5 MB"),
    }),
    f("info", "About", { kind: "textarea" }),
    f("telegram", "Telegram", { half: true, placeholder: "@username" }),
    f("instagram", "Instagram", { half: true, placeholder: "@username" }),
    f("linkedin", "LinkedIn", { half: true, placeholder: "https://" }),
    f("github", "GitHub", { half: true, placeholder: "https://" }),
    f("facebook", "Facebook", { half: true, placeholder: "https://" }),
    f("website", "Website", { half: true, placeholder: "https://" }),
  ];
}

export function toProfileFormData(values: Record<string, unknown>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value instanceof File) data.append(key, value);
    else if (value === null || value === undefined) continue;
    else if (key === "experience" && value === "") continue;
    else if (key === "password" && value === "") continue;
    else data.append(key, String(value));
  }
  return data;
}

export type SocialKind =
  "telegram" | "instagram" | "linkedin" | "github" | "facebook" | "website";

const handleBase: Partial<Record<SocialKind, string>> = {
  telegram: "https://t.me/",
  instagram: "https://instagram.com/",
  github: "https://github.com/",
};

export function socialHref(kind: SocialKind, value: string) {
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  const base = handleBase[kind];
  if (base) return base + v.replace(/^@/, "");
  return `https://${v}`;
}
