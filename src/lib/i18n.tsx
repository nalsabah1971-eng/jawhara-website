import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { copy, type Copy } from "../data/copy";
import { joined } from "./text";
import type { L10n, Lang } from "../data/types";

interface I18n {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: Copy;
  /** Localise an internal path: "/leasing" → "/ar/leasing" when Arabic. */
  href: (path: string) => string;
  /** The current page in the other language (router path; the visitor stays where they were on the page). */
  switchTo: string;
  pick: <T>(v: L10n<T>) => T;
}

const words: Record<Lang, Copy> = { en: joined(copy.en), ar: copy.ar };
const Ctx = createContext<I18n | null>(null);

export const langOf = (pathname: string): Lang => (/^\/ar(\/|$)/.test(pathname) ? "ar" : "en");
export const stripLang = (pathname: string) => pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
/** Addresses end in a slash, as the server answers them: one address per page, no redirect on the way. */
export const withLang = (lang: Lang, path: string) => (lang === "ar" ? "/ar" : "") + path.replace(/\/?$/, "/");

export function I18nProvider({ children }: { children: ReactNode }) {
  const { pathname, search, hash } = useLocation();
  const lang = langOf(pathname);
  const value = useMemo<I18n>(() => {
    const other: Lang = lang === "ar" ? "en" : "ar";
    return {
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      t: words[lang],
      href: (p) => withLang(lang, p),
      switchTo: withLang(other, stripLang(pathname)) + search + hash,
      pick: (v) => joined(v[lang]),
    };
  }, [lang, pathname, search, hash]);

  // Before children lay out: their first measurement must already see the right direction.
  if (typeof document !== "undefined" && document.documentElement.lang !== lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = value.dir;
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n outside provider");
  return v;
}
