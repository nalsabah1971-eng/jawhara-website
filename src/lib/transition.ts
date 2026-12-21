/** Shared-element hand-off between a portfolio image and a tower page hero (see TowerHero). */
export interface Handoff { mediaId: string; rect: DOMRect; radius?: string }
let pending: Handoff | null = null;

export function setHandoff(el: Element | null, mediaId: string) {
  if (!el) return;
  pending = { mediaId, rect: el.getBoundingClientRect() };
}
export function takeHandoff(mediaId: string): Handoff | null {
  const h = pending;
  pending = null;
  return h && h.mediaId === mediaId ? h : null;
}
