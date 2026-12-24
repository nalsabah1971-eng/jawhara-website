import { stripLang } from "./i18n";
import { stages } from "../data/stages";

/** What the navigation stands on at the top of a page: "tone" (a photograph or the dark ground of a tower), or paper. */
export function toneOf(path: string): "tone" | "paper" {
  const p = stripLang(path).replace(/\/$/, "") || "/", s = stages[/^\/towers\/([^/]+)$/.exec(p)?.[1] ?? ""];
  return p === "/" || s?.hero.dark ? "tone" : "paper";
}
