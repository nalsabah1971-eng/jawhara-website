import type { L10n } from "./types";

/** Company-level facts. Everything here comes from the official company profile. */
export const site = {
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") || "",
  /**
   * The office sheet (backend/google-apps-script): one address that takes enquiries and answers with the units that are free.
   * Paste it here, or set the two repository variables instead. Empty: enquiries are handed to WhatsApp or e-mail, and no availability is shown.
   */
  office: "",
  get enquiryEndpoint() { return (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined) || this.office; },
  get inventoryUrl() { return (import.meta.env.VITE_INVENTORY_URL as string | undefined) || this.office; },
  name: {
    en: "Jawhara Al-Shuwaikh International Real Estate",
    ar: "جوهرة الشويخ العالمية العقارية",
  } as L10n,
  shortName: { en: "Jawhara", ar: "جوهرة" } as L10n,
  division: { en: "Commercial Leasing Division", ar: "إدارة التأجير التجاري" } as L10n,
  phone: { display: "+965 2243 3335", href: "tel:+96522433335" },
  mobile: { display: "+965 5190 5666", href: "tel:+96551905666" },
  /**
   * WhatsApp deep link for the mobile number.
   * TODO(client): confirm this number is registered on WhatsApp; set `enabled: false` to hide every WhatsApp action.
   */
  whatsapp: { enabled: true, number: "96551905666" },
  email: "Waleed.Elgohary@outlook.com",
  maps: "https://www.google.com/maps/search/?api=1&query=Al%20Jawhara%20Tower%2C%20Ali%20Al-Salem%20Street%2C%20Kuwait%20City",
  instagram: "https://www.instagram.com/jawhara.kwt/",
  headquarters: {
    en: "Al Jawhara Tower, Ali Al-Salem Street, Al-Qibla, Kuwait City",
    ar: "برج الجوهرة، شارع علي السالم، القبلة، مدينة الكويت",
  } as L10n,
};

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
