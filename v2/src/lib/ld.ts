import { asset, src } from "@shared/media";
import { districts, site } from "@data/site";
import type { Lang, Property } from "@data/types";
export const share = (id: string) => src(asset(id), 1200);
export const org = (lang: Lang) => ({ "@context": "https://schema.org", "@type": "RealEstateAgent", name: site.name[lang], url: site.url || undefined, telephone: site.phone.display, email: site.email, address: { "@type": "PostalAddress", streetAddress: lang === "ar" ? "برج الجوهرة، شارع علي السالم، القبلة" : "Al Jawhara Tower, Ali Al-Salem Street, Al-Qibla", addressLocality: lang === "ar" ? "مدينة الكويت" : "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] });
export const place = (p: Property, lang: Lang) => ({ "@context": "https://schema.org", "@type": "Place", name: p.name[lang], description: p.lead[lang], address: { "@type": "PostalAddress", streetAddress: p.address[lang], addressLocality: districts[p.district][lang], addressCountry: "KW" }, ...(p.coordinates.precision === "building" ? { geo: { "@type": "GeoCoordinates", latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}) });
/** The photograph each tower is known by: whole, upright, in its own proportions. */
export const PORTRAIT: Record<string, string> = { "al-jawhara-tower": "al-jawhara-tower/photo-corner", "shaikha-tower": "shaikha-tower/photo-skyline", "downtown-tower": "downtown-tower/photo-front", "pearl-tower-1": "pearl-towers/photo-avenue", "pearl-tower-2": "pearl-towers/ig-pearls-coast", "silk-tower": "silk-tower/photo-front", "salwa-tower": "salwa-tower/photo-facade" };
export interface Shot { id: string; of: string[]; in: boolean }
const J = ["al-jawhara-tower"], S = ["shaikha-tower"], D = ["downtown-tower"], P1 = ["pearl-tower-1"], P2 = ["pearl-tower-2"], PP = [...P1, ...P2], K = ["silk-tower"], W = ["salwa-tower"], o = (id: string, of: string[]): Shot => ({ id, of, in: false }), i = (id: string, of: string[]): Shot => ({ id, of, in: true });
export const shots: Shot[] = [
  o("al-jawhara-tower/photo-avenue", J), o("al-jawhara-tower/photo-corner", J), o("al-jawhara-tower/exterior-aerial-sea", J), o("al-jawhara-tower/photo-palm", J), o("al-jawhara-tower/photo-terrace", J), o("al-jawhara-tower/photo-street", J),
  o("shaikha-tower/photo-skyline", S), o("shaikha-tower/photo-crowns", S), o("shaikha-tower/photo-white-face", S), o("shaikha-tower/ig-crown", S), o("shaikha-tower/ig-facade-up", S),
  o("downtown-tower/photo-front", D), o("downtown-tower/photo-gulf", D), o("downtown-tower/photo-arrival", D), o("downtown-tower/ig-aerial", D), i("downtown-tower/ig-roof-terrace", D),
  o("pearl-towers/photo-avenue", PP), o("pearl-towers/photo-dusk", PP), o("pearl-towers/ig-pearls-coast", PP), o("pearl-towers/ig-twin-podium", PP), o("pearl-towers/ig-beside-al-jawhara", [...PP, ...J]), i("pearl-towers/interior-reception", P1), i("pearl-towers/ig-lobby-wide", PP), i("pearl-towers/ig-executive", PP), i("pearl-towers/ig-boardroom", PP), i("pearl-towers/ig-office-view", PP), i("pearl-towers/ig-reception-desk", PP), i("pearl-towers/ig-kuwait-relief", PP),
  o("silk-tower/photo-front", K), o("silk-tower/photo-curves", K), o("silk-tower/collage-crown-signage", K), o("silk-tower/exterior-street-a", K),
  o("salwa-tower/photo-facade", W), o("salwa-tower/photo-palms", W), o("salwa-tower/ig-aerial-signage", W), o("salwa-tower/photo-entrance", W), i("salwa-tower/ig-reception", W), i("salwa-tower/ig-lift-lobby", W), i("salwa-tower/ig-sign", W),
];
