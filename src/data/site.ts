import type { L10n } from "./types";

/** Company-level facts. Everything here comes from the official company profile. */
export const site = {
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") || "",
  /**
   * The list of free units (docs/AVAILABILITY.md): the office sheet (backend/google-apps-script) or any CSV or JSON address.
   * Paste it here, or set the repository variable instead. Empty: no availability is shown.
   */
  inventory: "",
  get inventoryUrl() { return (import.meta.env.VITE_INVENTORY_URL as string | undefined) || this.inventory; },
  name: {
    en: "Jawhara Al-Shuwaikh International Real Estate",
    ar: "جوهرة الشويخ العالمية العقارية",
  } as L10n,
  shortName: { en: "Jawhara", ar: "جوهرة" } as L10n,
  /** The one way to reach the company: every enquiry on the site, in the brochures and in the preview opens this WhatsApp number. */
  whatsapp: { number: "96556665190", display: "+965 566 65190" },
  maps: "https://www.google.com/maps/search/?api=1&query=Al%20Jawhara%20Tower%2C%20Ali%20Al-Salem%20Street%2C%20Kuwait%20City",
  instagram: "https://www.instagram.com/jawhara.kwt/",
  headquarters: {
    en: "Al Jawhara Tower, Ali Al-Salem Street, Al-Qibla, Kuwait City",
    ar: "برج الجوهرة، شارع علي السالم، القبلة، مدينة الكويت",
  } as L10n,
};

/** For search engines: a chat for tenants. It is not said to be a telephone line, because the company has only given it for WhatsApp. */
export const chat = { "@type": "ContactPoint", contactType: "leasing", url: `https://wa.me/${site.whatsapp.number}`, availableLanguage: ["en", "ar"] };

export const districts = {
  qibla: { en: "Al-Qibla", ar: "القبلة" },
  sharq: { en: "Sharq", ar: "شرق" },
} as const;

/** The same kinds of space inside a sentence: "We are looking for a showroom in Sharq". */
export const spacePhrases = {
  office: { en: "office space", ar: "مكاتب" },
  "full-floor": { en: "a full floor", ar: "دور كامل" },
  headquarters: { en: "a corporate headquarters", ar: "مقر رئيسي" },
  retail: { en: "retail space", ar: "محل تجاري" },
  showroom: { en: "a showroom", ar: "معرض" },
  dining: { en: "restaurant space", ar: "مساحة لمطعم" },
} as const;

export const spaceTypeLabels = {
  office: { en: "Office space", ar: "مكاتب" },
  "full-floor": { en: "Full floor", ar: "دور كامل" },
  headquarters: { en: "Corporate headquarters", ar: "مقر رئيسي" },
  retail: { en: "Retail", ar: "محلات تجارية" },
  showroom: { en: "Showroom", ar: "معارض" },
  dining: { en: "Restaurant & hospitality", ar: "مطاعم وضيافة" },
} as const;
