import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { districts, spaceTypeLabels } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { track } from "./track";

/**
 * What the visitor is looking for. One answer for the whole visit: it follows from the opening to the towers, the leasing
 * page, the form and every WhatsApp message, in both languages. Kept for the browser session only.
 * An address can set it: ?space=office&district=sharq&area=300&tower=silk-tower
 */
export interface Need { space: SpaceType | ""; district: District | ""; area: string }
/** `unit`: a confirmed unit the visitor asked about, as "tower/unit". */
interface State { need: Need; towers: string[]; unit?: string }

export const NONE: Need = { space: "", district: "", area: "" };
const EMPTY: State = { need: NONE, towers: [] }, KEY = "jawhara:need";
const okArea = (a: string) => (/^[0-9٠-٩]{1,5}$/.test(a) ? a : "");
const clean = (n: Partial<Record<keyof Need, unknown>>): Need => {
  const s = String(n.space ?? ""), d = String(n.district ?? "");
  return { space: Object.hasOwn(spaceTypeLabels, s) ? (s as SpaceType) : "", district: Object.hasOwn(districts, d) ? (d as District) : "", area: okArea(String(n.area ?? "")) };
};

let state = EMPTY;
const listeners = new Set<() => void>();
function write(next: State) {
  if (JSON.stringify(next) === JSON.stringify(state)) return;
  state = next;
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: kept in memory */ }
  listeners.forEach((l) => l());
}
function adopt(q: URLSearchParams) {
  const tower = q.get("tower") ?? "", named = ["space", "district", "area"].some((k) => q.has(k));
  write({ ...state, need: named ? clean(Object.fromEntries(q)) : state.need, towers: bySlug(tower) && !state.towers.includes(tower) ? [...state.towers, tower] : state.towers });
}
if (typeof window !== "undefined") {
  try { const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null"); if (v) state = { need: clean(v.need ?? {}), towers: (v.towers ?? []).filter((s: string) => bySlug(s)), unit: typeof v.unit === "string" ? v.unit : undefined }; } catch { /* nothing saved */ }
  adopt(new URLSearchParams(window.location.search));
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const currentNeed = () => state.need;
export const setNeed = (need: Need) => write({ ...state, need: clean(need) });
export const setTowers = (towers: string[]) => write({ ...state, towers, unit: towers.includes(state.unit?.split("/")[0] ?? "") ? state.unit : undefined });
export const askUnit = (tower: string, id: string) => write({ ...state, unit: `${tower}/${id}`, towers: state.towers.includes(tower) ? state.towers : [...state.towers, tower] });
export const isSet = (n: Need) => !!(n.space || n.district || n.area);
export const towersFor = (n: Pick<Need, "space" | "district">) => properties.filter((p) => (!n.space || p.spaceTypes.includes(n.space)) && (!n.district || p.district === n.district));
export const query = (n: Need) => new URLSearchParams(Object.entries(n).filter(([, v]) => v)).toString();

export function useNeed() {
  const { need, towers, unit } = useSyncExternalStore(subscribe, () => state, () => EMPTY);
  const matches = useMemo(() => towersFor(need), [need]);
  return { need, towers, matches, unit };
}
/** The same, on pages whose address says what is being looked for, so that the page can be shared, reloaded and linked from an advertisement. */
export function useNeedInAddress() {
  const [params, setParams] = useSearchParams();
  const { state: nav } = useLocation();
  const all = useNeed();
  const own = !!(nav as { need?: boolean } | null)?.need; // this address was written here, a moment ago
  useEffect(() => { if (!own) adopt(params); }, [params, own]);
  const { space, district, area } = all.need;
  useEffect(() => {
    const id = window.setTimeout(() => {
      const next = new URLSearchParams(params), n = currentNeed();
      (Object.keys(NONE) as (keyof Need)[]).forEach((k) => (n[k] ? next.set(k, n[k]) : next.delete(k)));
      next.delete("tower");
      if (next.toString() !== params.toString()) setParams(next, { replace: true, preventScrollReset: true, state: { need: true } });
    }, 250);
    return () => clearTimeout(id);
  }, [space, district, area]); // eslint-disable-line react-hooks/exhaustive-deps
  const first = useRef(true);
  useEffect(() => {
    if (first.current || !isSet(currentNeed())) { first.current = false; return; }
    const id = window.setTimeout(() => track("property_search", { space, district, area }), 1200);
    return () => clearTimeout(id);
  }, [space, district, area]);
  return all;
}
