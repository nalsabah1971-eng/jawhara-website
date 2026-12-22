import type { Group, Mesh, Vector3 } from "three";
import type { L10n } from "@data/types";
import type { Plan } from "./plan";

/**
 * What the explorer needs from a building, wherever its geometry comes from. The drawn tower (jawhara.ts) and an imported
 * CAD model (glb.ts) both answer this, so the camera, floor picker, plans and enquiries work the same for every tower.
 */
export interface Level { index: number; label: string; y: number; height: number; hit: Mesh }
export interface Pose { hover: number | null; level: number | null; spread: number; suite: string | null; suiteHover: string | null; still: boolean }
export interface TowerModel {
  group: Group;
  levels: Level[];
  /** Position and turn on the city plan. */
  place: { x: number; z: number; turn: number };
  height: number;
  planOf(level: number): Plan | null;
  /** Moves towards the pose; true while anything is still moving. */
  update(dt: number, pose: Pose): boolean;
  /** Where a level or a suite is now, in the building's own coordinates. */
  pointOf(level: number, suite?: string, out?: Vector3): Vector3;
  dispose(): void;
}
/** "illustrative" models are always labelled as such on screen. Only a model derived from the building's own drawings may be "measured". */
export type Standing = "illustrative" | "measured";
export interface TowerSource { slug: string; standing: Standing; levels: number; note: L10n; /** Rooms and units of a level; null while there is no drawing. */ planOf(level: number): Plan | null; load(): Promise<TowerModel> }
