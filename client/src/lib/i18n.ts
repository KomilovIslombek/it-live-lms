import { createContext, useContext } from "react";

export type Language = "uz" | "en";

export const languages: { value: Language; label: string }[] = [
  { value: "uz", label: "O‘zbek tili" },
  { value: "en", label: "English" },
];

export type Translate = (
  text: string,
  vars?: Record<string, string | number>,
) => string;

export const I18nContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translate;
} | null>(null);

export function fill(text: string, vars?: Record<string, string | number>) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(vars[key] ?? `{${key}}`),
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside I18nProvider");
  return context;
}

export function useT() {
  return useI18n().t;
}
