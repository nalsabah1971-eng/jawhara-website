/**
 * The seven windows, in the order they stand on the homepage, on the portfolio and wherever the towers are shown together.
 *  axis  where the middle of the tower is in its photograph (0 left … 1 right): a narrow window is centred on it, so that the tower is always whole
 *  wide  another photograph for the open window, where the first one is too narrow to open far
 */
export const riwaq: { slug: string; axis: number; wide?: { id: string; axis: number } }[] = [
  { slug: "al-jawhara-tower", axis: 0.454 },
  { slug: "salwa-tower", axis: 0.438 },
  { slug: "pearl-tower-2", axis: 0.45 },
  { slug: "silk-tower", axis: 0.435, wide: { id: "silk-tower/photo-front", axis: 0.45 } },
  { slug: "pearl-tower-1", axis: 0.6 },
  { slug: "downtown-tower", axis: 0.47 },
  { slug: "shaikha-tower", axis: 0.57, wide: { id: "shaikha-tower/photo-crowns", axis: 0.48 } },
];
export const riwaqPhoto = (slug: string) => `riwaq/${slug}`;
