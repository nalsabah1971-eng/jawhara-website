import type { ComponentProps, MouseEvent } from "react";
import { Link, useLocation, useNavigate, useResolvedPath } from "react-router-dom";
import { stages } from "../data/stages";
import { cover } from "../lib/transition";
import { prefersReducedMotion } from "../lib/motion";

/** Internal link. The next page's colour rises over the current one: a tower's own sky, or the site's stone. */
export default function Go({ onClick, ...props }: ComponentProps<typeof Link>) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const to = useResolvedPath(props.to);
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || prefersReducedMotion()) return;
    if (to.pathname.replace(/\/$/, "") === pathname.replace(/\/$/, "")) return; // same page: plain hash / query change
    e.preventDefault();
    const slug = /\/towers\/([^/]+)/.exec(to.pathname)?.[1];
    const s = slug ? stages[slug] : undefined;
    cover(s ? `linear-gradient(${s.sky[0]}, ${s.sky[1]})` : "var(--stone)", () => navigate(props.to));
  };
  return <Link {...props} onClick={go} />;
}
