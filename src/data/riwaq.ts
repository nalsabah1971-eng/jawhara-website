/** The horizontal focal point of each portrait, measured from its left edge. */
export const riwaq: { slug: string; axis: number; wide?: { id: string; axis: number }; }[] = [
  { slug: "al-jawhara-tower", axis: 0.454 },
  { slug: "salwa-tower", axis: 0.438 },
  { slug: "pearl-tower-2", axis: 0.45 },
  { slug: "silk-tower", axis: 0.435, wide: { id: "silk-tower/photo-front", axis: 0.45 } },
  { slug: "pearl-tower-1", axis: 0.6 },
  { slug: "downtown-tower", axis: 0.47 },
  { slug: "shaikha-tower", axis: 0.57, wide: { id: "shaikha-tower/photo-crowns", axis: 0.48 } },
];
export const riwaqPhoto = (slug: string) => `riwaq/${slug}`;
