import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { copy, type Copy } from "../data/copy";
import type { L10n, Lang } from "../data/types";

interface I18n {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: Copy;
  /** Localise an internal path: "/leasing" → "/ar/leasing" when Arabic. */
  href: (path: string) => string;
  /** The current page in the other language. */
  switchHref: string;
  pick: <T>(v: L10n<T>) => T;
}

const Ctx = createContext<I18n | null>(null);

export const langOf = (pathname: string): Lang => (/^\/ar(\/|$)/.test(pathname) ? "ar" : "en");
export const stripLang = (pathname: string) => pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
export const withLang = (lang: Lang, path: string) => (lang === "ar" ? (path === "/" ? "/ar" : `/ar${path}`) : path);

export function I18nProvider({ children }: { children: ReactNode }) {
  const { pathname, search, hash } = useLocation();
  const lang = langOf(pathname);
  const value = useMemo<I18n>(() => {
    const other: Lang = lang === "ar" ? "en" : "ar";
    return {
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      t: copy[lang],
      href: (p) => withLang(lang, p),
      switchHref: import.meta.env.BASE_URL.replace(/\/$/, "") + withLang(other, stripLang(pathname)) + search + hash,
      pick: (v) => v[lang],
    };
  }, [lang, pathname, search, hash]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = value.dir;
  }, [lang, value.dir]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n outside provider");
  return v;
}
