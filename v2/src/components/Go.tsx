import { useEffect, useRef, useState, type ComponentProps, type MouseEvent } from "react";
import { Link, useLocation, useNavigate, type NavigateFunction } from "react-router-dom";
import { stripLang } from "@shared/i18n";
import { calm } from "../lib/use";
import { toTop } from "../lib/scroll";

/** Pages that share the 3D model: going from one to another is a camera flight. All other pages change behind closing floors. */
const flies = (p: string) => /^\/(explore\/.*|map\/?)?$/.test(stripLang(p));
let close: ((then: () => void) => void) | null = null, base = "";
const bare = (p: string) => (base && p.startsWith(base) ? p.slice(base.length) || "/" : p);
export function travel(nav: NavigateFunction, to: string, state?: unknown) {
  const here = bare(window.location.pathname), there = to.split(/[?#]/)[0] || here, same = there === here;
  const go = () => { nav(to, { state }); if (!to.includes("#") && !same) toTop(); };
  if (!close || same || calm() || (flies(here) && flies(there))) go(); else close(go);
}
export default function Go({ to, onClick, state, ...p }: ComponentProps<typeof Link> & { to: string }) {
  const nav = useNavigate();
  return <Link to={to} state={state} {...p} onClick={(e: MouseEvent<HTMLAnchorElement>) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || p.target) return; e.preventDefault(); travel(nav, to, state); }} />;
}
/** Six floors close over the page, the page changes, they open again. */
export function Floors() {
  const [at, setAt] = useState<"open" | "shut" | "off">("off"), busy = useRef(0), { pathname } = useLocation();
  useEffect(() => {
    base = import.meta.env.BASE_URL.replace(/\/$/, "");
    close = (then) => {
      if (busy.current) { then(); return; }
      setAt("shut"); busy.current = window.setTimeout(() => { then(); requestAnimationFrame(() => requestAnimationFrame(() => { setAt("open"); busy.current = window.setTimeout(() => { setAt("off"); busy.current = 0; }, 620); })); }, 500);
    };
    return () => { close = null; clearTimeout(busy.current); busy.current = 0; };
  }, []);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } document.getElementById("main")?.focus({ preventScroll: true }); }, [pathname]);
  return <div className={`floors is-${at}`} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div>;
}
