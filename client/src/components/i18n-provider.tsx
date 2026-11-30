import { useState, type ReactNode } from "react";
import { I18nContext, fill, type Language, type Translate } from "@/lib/i18n";
import { uz } from "@/lib/i18n-uz";

const STORAGE_KEY = "lms-language";

function initialLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "en" || saved === "uz" ? saved : "uz";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setState] = useState<Language>(initialLanguage);

  const setLanguage = (next: Language) => {
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next;
    setState(next);
  };

  const t: Translate = (text, vars) =>
    fill(language === "uz" ? (uz[text] ?? text) : text, vars);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}
