import { useSyncExternalStore } from "react";
import { properties } from "@data/properties";
import type { District, Property, SpaceType, Unit } from "@data/types";

/** What the visitor is looking for, and the towers they have put aside. Kept in this browser tab only. */
export interface Brief { space: SpaceType | ""; district: District | ""; area: string; budget: string; parking: boolean; move: string; towers: string[] }
export const EMPTY: Brief = { space: "", district: "", area: "", budget: "", parking: false, move: "", towers: [] };
const KEY = "jawhara:brief", SPACES = ["office", "full-floor", "headquarters", "retail", "showroom", "dining"];
let now: Brief = EMPTY; const subs = new Set<() => void>();
const digits = (v: unknown) => (typeof v === "string" ? v.replace(/[^0-9٠-٩]/g, "").slice(0, 6) : "");
const clean = (o: Record<string, unknown>): Brief => ({
  space: SPACES.includes(o.space as string) ? (o.space as SpaceType) : "", district: o.district === "qibla" || o.district === "sharq" ? o.district : "", area: digits(o.area), budget: digits(o.budget), parking: o.parking === true || o.parking === "1",
  move: typeof o.move === "string" && /^\d{4}-\d{2}$/.test(o.move) ? o.move : "", towers: Array.isArray(o.towers) ? o.towers.filter((s) => properties.some((p) => p.slug === s)) : [],
});
/** After the first paint: the page itself is rendered at build time without anyone's choices. A link may carry a brief. */
export function openBrief(over: Partial<Brief> = {}) {
  let kept: Record<string, unknown> = {}; try { kept = JSON.parse(sessionStorage.getItem(KEY) ?? "{}"); } catch { /* nothing kept */ }
  const q = new URLSearchParams(window.location.search), link: Record<string, unknown> = {}; for (const k of ["space", "district", "area", "budget", "parking", "move"]) if (q.has(k)) link[k] = q.get(k);
  setBrief(clean({ ...kept, ...link, ...over }));
}
export function setBrief(p: Partial<Brief>) { now = { ...now, ...p }; try { sessionStorage.setItem(KEY, JSON.stringify(now)); } catch { /* private mode */ } subs.forEach((f) => f()); }
export const toggleTower = (slug: string) => { const on = now.towers.includes(slug); setBrief({ towers: on ? now.towers.filter((s) => s !== slug) : [...now.towers, slug] }); return !on; };
export const useBrief = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => now, () => EMPTY);

export const latin = (s: string) => Number(s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))) || 0;
/** Parking is only known where the company profile names it. */
export const parkingOf = (p: Property) => { const i = p.spec.services.en.findIndex((s) => /parking|car park/i.test(s)); return i < 0 ? null : { en: p.spec.services.en.filter((s) => /parking|car park/i.test(s)), ar: p.spec.services.ar.filter((s) => /مواقف|صف السيارات/.test(s)) }; };
/** Units on record that suit the brief. Empty until the company supplies its inventory (units.ts). */
export const unitsFor = (units: Unit[], b: Brief): Unit[] => units.filter((u) => u.available && (!b.space || u.type === b.space) && (!b.area || !u.areaSqm || Math.abs(u.areaSqm - latin(b.area)) <= latin(b.area) * 0.3) && (!b.budget || !u.monthlyRentKwd || u.monthlyRentKwd <= latin(b.budget)) && (!b.move || !u.availableFrom || u.availableFrom.slice(0, 7) <= b.move));
/** Towers whose verified description fits. Area, budget and date never rule a tower out: without inventory nobody but the leasing team knows. */
export const matches = (b: Brief) => properties.filter((p) => (!b.district || p.district === b.district) && (!b.space || p.spaceTypes.includes(b.space)) && (!b.parking || parkingOf(p)));
