import { useSyncExternalStore } from "react";
import { properties } from "@data/properties";
import type { Unit } from "@data/types";

/**
 * Units to let. They come from properties.ts → units, or, when VITE_INVENTORY_URL is set, from that address on every visit:
 *   { "al-jawhara-tower": [{ "id": "JW-1203", "type": "office", "floor": "12", "suite": "C", "areaSqm": 240, "available": true, "availableFrom": "2027-02-01" }] }
 * Anything that is not a complete unit of a known tower is left out. When the address does not answer, the site says "on request", as it does without units.
 */
export type LiveUnit = Unit & { suite?: string };
let now: Record<string, LiveUnit[]> = Object.fromEntries(properties.map((p) => [p.slug, p.units])); const first = now, subs = new Set<() => void>();
const TYPES = ["office", "full-floor", "headquarters", "retail", "showroom", "dining"], amount = (v: unknown) => (typeof v === "number" && v > 0 && Number.isFinite(v) ? v : undefined);
export function cleanUnits(raw: unknown): LiveUnit[] {
  return (Array.isArray(raw) ? raw : []).flatMap((u: Record<string, unknown>) => (u && typeof u.id === "string" && TYPES.includes(u.type as string) && typeof u.available === "boolean"
    ? [{ id: u.id, type: u.type as Unit["type"], available: u.available, floor: u.floor === undefined ? undefined : String(u.floor), suite: typeof u.suite === "string" ? u.suite : undefined, areaSqm: amount(u.areaSqm), monthlyRentKwd: amount(u.monthlyRentKwd), availableFrom: typeof u.availableFrom === "string" && /^\d{4}-\d{2}-\d{2}/.test(u.availableFrom) ? u.availableFrom : undefined }] : []));
}
export async function openUnits(url = import.meta.env.VITE_INVENTORY_URL as string | undefined) {
  if (!url) return;
  try { const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) return; const all = (await r.json()) as Record<string, unknown>; now = Object.fromEntries(properties.map((p) => [p.slug, all[p.slug] ? cleanUnits(all[p.slug]) : p.units])); subs.forEach((f) => f()); } catch { /* the leasing team answers instead */ }
}
export const useUnits = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => now, () => first);
