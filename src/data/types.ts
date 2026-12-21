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
  /** "verified" = surveyed / confirmed by the company. "district" = approximate, district-level placement only. */
  precision: "verified" | "district";
}

export interface Feature {
  title: L10n;
  body: L10n;
}

export interface Property {
  slug: string;
  index: string; // "01" … "07"
  name: L10n;
  district: District;
  address: L10n;
  /** One-line positioning statement. */
  tagline: L10n;
  description: L10n<string[]>;
  propertyType: L10n;
  propertyTypeNote?: L10n;
  spaceTypes: SpaceType[];
  amenities: L10n<string[]>;
  features: Feature[];
  /** Media ids (see src/data/media.manifest.json). `hero` is also used for shared-element transitions. */
  media: { hero: string; gallery: string[]; videos: string[] };
  /** How the property page composes its gallery — driven by the photographs that exist. */
  layout: "slits" | "diptych" | "triptych" | "mosaic";
  coordinates: Coordinates;
  /** Slug of a related property (Pearl Tower 1 ⇄ Pearl Tower 2). */
  twin?: string;
  units: Unit[];
  seo: L10n<{ title: string; description: string }>;
}
