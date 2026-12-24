import city from "../data/city.json";
const spots=city.towers as Record<string,{at:number[]}>;

/** Landmarks nearest to a tower, in metres on the plan (1 unit = 1 m), rounded to 50 m. */
export function nearby(slug: string, n = 5) {
  const [x, y] = spots[slug].at;
  return city.landmarks.map((l) => ({ name: l.name, m: Math.max(50, Math.round(Math.hypot(l.at[0] - x, l.at[1] - y) / 50) * 50) })).sort((a, b) => a.m - b.m).slice(0, n);
}
