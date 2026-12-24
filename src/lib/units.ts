import { useSyncExternalStore } from "react";
import { bySlug, properties } from "../data/properties";
import { site } from "../data/site";
import type { L10n, SpaceType, Unit } from "../data/types";

/**
 * Confirmed availability. The leasing team keeps it in a table, never in code:
 *   VITE_INVENTORY_URL   the office sheet (backend/google-apps-script) or any address that answers with JSON or CSV
 *   otherwise            /data/availability.csv, a file of this site that opens in Excel (docs/AVAILABILITY.md)
 * A row that is not complete, or names an unknown tower, is left out. No answer, or an empty table, means that nothing is
 * claimed: the pages then say that the leasing team confirms what is available.
 */
export type LiveUnit = Unit & { tower: string; suite?: string; plan?: string };
export interface Inventory { units: LiveUnit[]; updated?: string }
const EMPTY: Inventory = { units: properties.flatMap((p) => p.units.map((u) => ({ ...u, tower: p.slug }))) };

/** Words people really type in a sheet, in both languages. */
const TYPES: Record<string, SpaceType> = {
  office: "office", offices: "office", "office space": "office", "مكتب": "office", "مكاتب": "office",
  "full-floor": "full-floor", "full floor": "full-floor", floor: "full-floor", "دور كامل": "full-floor", "دور": "full-floor",
  headquarters: "headquarters", hq: "headquarters", "corporate headquarters": "headquarters", "مقر": "headquarters", "مقر رئيسي": "headquarters",
  retail: "retail", shop: "retail", "محل": "retail", "محل تجاري": "retail", "محلات": "retail",
  showroom: "showroom", "معرض": "showroom", "معارض": "showroom",
  dining: "dining", restaurant: "dining", cafe: "dining", "مطعم": "dining", "مطاعم": "dining",
};
const YES = new Set(["available", "yes", "true", "1", "vacant", "متاح", "متاحة", "نعم", "شاغر", "شاغرة"]);
const plainKey = (v: unknown) => String(v ?? "").replace(/[\u200e\u200f\ufeff]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
const digits = (v: unknown) => String(v ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[,٬\s]/g, "").replace("٫", ".");
const amount = (v: unknown) => { const m = /^\d+(\.\d+)?$/.exec(digits(v)), n = m ? Number(m[0]) : 0; return Number.isFinite(n) && n > 0 ? n : undefined; };
const towers = new Map<string, string>();
for (const p of properties) for (const k of [p.slug, p.slug.replace(/-tower|-/g, (x) => (x === "-" ? " " : "")), p.name.en, p.name.en.replace(/ Tower/, ""), p.name.ar, p.name.ar.replace(/^برج /, "")]) towers.set(plainKey(k), p.slug);
const link = (v: unknown) => { const s = String(v ?? "").trim(); return /^https:\/\/\S+$/.test(s) ? s : undefined; };
/** 2027-02-01, or 1/2/2027 as it is written in Kuwait: day first. */
const day = (v: unknown) => {
  const s = digits(v).slice(0, 10), iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s), dmy = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  const out = iso ? `${iso[1]}-${iso[2]}-${iso[3]}` : dmy ? `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}` : "";
  return out && !Number.isNaN(Date.parse(out)) && new Date(out).toISOString().startsWith(out) ? out : undefined;
};

export function cleanRow(r: Record<string, unknown>): LiveUnit | null {
  const tower = towers.get(plainKey(r.tower)), type = TYPES[plainKey(r.type)], id = String(r.unit ?? r.id ?? "").trim();
  if (!tower || !Object.hasOwn(TYPES,plainKey(r.type)) || !type || !id || !bySlug(tower)) return null;
  const en = String(r.note_en ?? "").trim(), ar = String(r.note_ar ?? "").trim();
  const floor = String(r.floor ?? "").trim();
  return { id, tower, type, floor: floor || undefined, areaSqm: amount(r.area_sqm ?? r.areaSqm), monthlyRentKwd: amount(r.rent_kwd ?? r.monthlyRentKwd), available: YES.has(plainKey(r.status ?? r.available)), availableFrom: day(r.available_from ?? r.availableFrom), plan: link(r.plan), note: en || ar ? ({ en: en || ar, ar: ar || en } as L10n) : undefined };
}

/** A small CSV reader: quoted cells, commas or semicolons (Excel in some regions), any line ending. */
export function parseCsv(text: string): Record<string, string>[] {
  const src = text.replace(/^\ufeff/, ""), head = src.slice(0, src.search(/\r|\n|$/)), sep = (head.match(/;/g)?.length ?? 0) > (head.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [[]]; let cell = "", quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) { if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === sep) { rows.at(-1)!.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && src[i + 1] === "\n") i++; rows.at(-1)!.push(cell); cell = ""; rows.push([]); }
    else cell += c;
  }
  rows.at(-1)!.push(cell);
  const [names, ...body] = rows, keys = names.map((n) => plainKey(n).replace(/ /g, "_"));
  return body.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ""])));
}
export function readInventory(body: string): Inventory {
  let rows: Record<string, unknown>[], updated: string | undefined;
  if (/^\s*[[{]/.test(body)) { const j = JSON.parse(body); rows = Array.isArray(j) ? j : Array.isArray(j.units) ? j.units : []; updated = day(j.updated); }
  else if (/^\s*</.test(body)) throw new Error("a page, not a table"); // a login or error page answered instead
  else rows = parseCsv(body);
  const seen = new Set<string>();
  const units = rows.flatMap((r) => { const u = r && typeof r === "object" ? cleanRow(r) : null, k = u && `${u.tower}/${u.id}`; if (!u || !k || seen.has(k)) return []; seen.add(k); return [u]; });
  return { units, updated };
}

let now = EMPTY, asked = false; const subs = new Set<() => void>();
async function open() {
  if (asked || typeof window === "undefined") return; asked = true;
  try { const r = await fetch(site.inventoryUrl || `${import.meta.env.BASE_URL}data/availability.csv`, { cache: "no-cache" }); if (!r.ok) return; now = readInventory(await r.text()); subs.forEach((f) => f()); } catch { /* the leasing team answers instead */ }
}
export function useInventory() {
  const inv = useSyncExternalStore((f) => { subs.add(f); void open(); return () => { subs.delete(f); }; }, () => now, () => EMPTY);
  return inv;
}
export const free = (units: LiveUnit[]) => units.filter((u) => u.available);
/** The units that answer a brief: the same kind, and at least four fifths of the area asked for. A unit without an area is kept, and says so. */
export const unitsFor = (units: LiveUnit[], n: { space: string; area: string }) => { const a = amount(n.area) ?? 0; return free(units).filter((u) => (!n.space || u.type === n.space) && (!a || (u.areaSqm != null && u.areaSqm >= a))); };
