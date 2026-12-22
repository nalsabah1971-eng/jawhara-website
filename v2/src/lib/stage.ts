import { useSyncExternalStore } from "react";

/** What the one 3D model on the site is showing. Pages write to it; the canvas (three/Stage.tsx) follows. */
export type Mode = "home" | "explore" | "map" | "off";
export interface StageState { mode: Mode; level: number | null; hover: number | null; suite: string | null; suiteHover: string | null; spread: boolean; hour: number; tower: string | null; /** whose model the explorer has open */ building: string; ready: boolean; failed: boolean; /** live 3D on this device: not known yet, running, only on request, impossible */ can: "wait" | "yes" | "ask" | "no"; /** which part of the opening is on screen, for the still pictures */ chapter: number }
let state: StageState = { mode: "off", level: null, hover: null, suite: null, suiteHover: null, spread: false, hour: 9.3, tower: null, building: "al-jawhara-tower", ready: false, failed: false, can: "wait", chapter: 0 };
const first = state, subs = new Set<() => void>();
export const stage = () => state;
export function setStage(p: Partial<StageState>) {
  if (!Object.entries(p).some(([k, v]) => state[k as keyof StageState] !== v)) return;
  state = { ...state, ...p }; subs.forEach((f) => f());
}
export const onStage = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useStage = () => useSyncExternalStore(onStage, () => state, () => first);

/** Values that change every frame stay out of React. */
export const live = { scroll: 0, intro: 0, seen: true, wake: () => {}, nudge: (_: { az?: number; pol?: number; zoom?: number }) => {}, home: () => {} };

/** Labels in the page that stick to a point of the model. */
export interface Tag { el: HTMLElement; kind: "level" | "suite" | "tower"; id: string }
export const tags = new Set<Tag>();
