import type { TowerSource } from "./model";
import { plan, STEP } from "./plan";

/**
 * Every tower the explorer can open. To add one:
 *  · from drawings: export a GLB (names in glb.ts), put it in public/model/, and add
 *      { slug: "silk-tower", standing: "measured", levels: …, note: …, planOf, load: () => import("./glb").then((m) => m.loadGlb("silk-tower.glb", { place: { x, z, turn }, planOf })) }
 *    Its page then offers "Open it in 3D", and units on record (lib/units.ts) appear on their floors.
 *  · drawn in code: write a builder that returns a TowerModel, as jawhara.ts does.
 */
export const sources: TowerSource[] = [{
  slug: "al-jawhara-tower", standing: "illustrative", levels: 27,
  note: { en: "Illustrative model, made from photographs and the footprint on the open city map. Floor numbers, floor plans and furniture are examples, not the building's records.", ar: "نموذج توضيحي أُعد من الصور ومن حدود المبنى على الخريطة المفتوحة. أرقام الأدوار ومخططاتها وأثاثها أمثلة، وليست من سجلات المبنى." },
  planOf: (i) => plan(i < STEP),
  load: async () => (await import("./jawhara")).buildJawhara(),
}];
export const sourceOf = (slug: string) => sources.find((s) => s.slug === slug);
