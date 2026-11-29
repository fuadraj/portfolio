import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { en, type Content } from "./en";
import { bn } from "./bn";

export type Lang = "en" | "bn";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Content;
  dir: "ltr";
};

const I18nContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "fuad.lang";
const DICTS: Record<Lang, Content> = { en, bn };

function initialLang(): Lang {
  if (typeof window === "undefined") return "en";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "bn") return saved;
  const nav = window.navigator.language?.toLowerCase() ?? "en";
  return nav.startsWith("bn") ? "bn" : "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    const t = DICTS[lang];
    document.documentElement.setAttribute("lang", lang === "bn" ? "bn" : "en");
    document.documentElement.setAttribute("data-lang", lang);
    document.title = t.meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t.meta.description);
    window.localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const value = useMemo<Ctx>(
    () => ({ lang, setLang: setLangState, t: DICTS[lang], dir: "ltr" }),
    [lang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

export type { Content };
