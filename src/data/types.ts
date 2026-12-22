export type Lang = "en" | "ar";
export type L10n<T = string> = Record<Lang, T>;

export type District = "qibla" | "sharq";
export type SpaceType = "office" | "full-floor" | "headquarters" | "retail" | "showroom" | "dining";

/** A leasable unit. The array is empty until verified inventory is supplied (CMS / database). */
export interface Unit {
  id: string;
  type: SpaceType;
  floor?: string;
  areaSqm?: number;
  monthlyRentKwd?: number;
  available: boolean;
  availableFrom?: string; // ISO date
  note?: L10n;
}

export interface Coordinates {
  lat: number;
  lng: number;
  /** "building" = the tower's own footprint in open map data. "street" = right street, position on it approximate. */
  precision: "building" | "street";
}

export interface Property {
  slug: string;
  index: string; // "01" … "07"
  name: L10n;
  district: District;
  address: L10n;
  /** One-line positioning statement. */
  tagline: L10n;
  /** Two sentences that open the tower page. */
  lead: L10n;
  propertyType: L10n;
  spaceTypes: SpaceType[];
  /** The specification sheet. Company profile and signage only; leave a fact out rather than estimate it. */
  spec: Record<"location" | "building" | "services", L10n<string[]>>;
  /** Photograph used in shared links and search results. The page itself is composed in stages.ts. */
  media: { hero: string };
  coordinates: Coordinates;
  /** Slug of a related property (Pearl Tower 1 ⇄ Pearl Tower 2). */
  twin?: string;
  units: Unit[];
  seo: L10n<{ title: string; description: string }>;
}
