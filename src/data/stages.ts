import type { L10n } from "./types";

/**
 * Art direction, one entry per tower. Exteriors are shown as black-and-white prints, rooms in colour.
 *  hero   the opening of its own page: one to three windows, a different composition for each tower (styles/riwaq.css, .hero-*).
 *         axis: where the tower stands in the photograph, so that a narrower window stays centred on it. dark: the page opens on its tone
 *  tone   the dark ground of its page: near black
 *  views  the photographs of the tower, outside first, then inside (components/Gallery.tsx). Real photographs only
 *  features  three things that make the tower recognisable, each a part of a real photograph (media/catalog.json, detail/…). Only what the photograph shows or the company profile states
 */
export interface Shot { id: string; focus?: string; m?: string; mf?: string }
export interface View { id: string; at: keyof (typeof import("./views"))["views"]; inside?: true }
export interface Feature { id: string; title: L10n; body: L10n }
export interface Stage {
  name: L10n;
  hero: { kind: "avenue" | "pair" | "ledge" | "night" | "street" | "curve" | "climb"; dark?: true; shots: [id: string, axis: number][] };
  tone: string; views: View[]; features: Feature[];
}

const S = "shaikha-tower/", D = "downtown-tower/", P = "pearl-towers/", W = "salwa-tower/", J = "al-jawhara-tower/", K = "silk-tower/";

export const stages: Record<string, Stage> = {
  "al-jawhara-tower": {
    name: { en: "Al Jawhara", ar: "الجوهرة" },
    hero: { kind: "avenue", shots: [["riwaq/al-jawhara-tower", 0.454]] },
    tone: "#1b1a17",
    features: [
      { id: "detail/al-jawhara-tower-a", title: { en: "An open lattice", ar: "شبكة مفتوحة" }, body: { en: "It climbs one whole corner of the tower, and marks it from far down the street.", ar: "تصعد على زاوية كاملة من البرج وتميزه من بعيد على امتداد الشارع." } },
      { id: "detail/al-jawhara-tower-b", title: { en: "A rounded front", ar: "واجهة مستديرة" }, body: { en: "Bands of glass wrap a curved face that rises above the street.", ar: "أشرطة زجاجية تلتف حول واجهة منحنية ترتفع فوق الشارع." } },
      { id: "detail/al-jawhara-tower-c", title: { en: "Shops at the foot", ar: "محلات عند القاعدة" }, body: { en: "Restaurants and shops open directly onto Ali Al-Salem Street, below the offices.", ar: "مطاعم ومحلات تفتح مباشرة على شارع علي السالم، أسفل المكاتب." } },
    ],
    views: [{ id: J + "ig-liberation", at: "liberation" }, { id: J + "photo-avenue", at: "avenue" }, { id: J + "photo-corner", at: "corner" }, { id: J + "photo-palm", at: "side" }, { id: J + "ig-lattice-sea", at: "bay" }, { id: J + "ig-dome", at: "dome" }, { id: J + "photo-street", at: "street" }, { id: J + "photo-terrace", at: "terrace" }, { id: J + "ig-shop", at: "unit", inside: true }, { id: J + "ig-retail-unit", at: "unit", inside: true }],
  },
  "shaikha-tower": {
    name: { en: "Shaikha", ar: "شيخة" },
    hero: { kind: "pair", shots: [[S + "photo-twins", 0.46], [S + "photo-crowns", 0.5]] },
    tone: "#1b1a17",
    features: [
      { id: "detail/shaikha-tower-a", title: { en: "A pair", ar: "برجان توأم" }, body: { en: "A twin-tower design: the pattern on one mirrors the pattern on the other.", ar: "تصميم لبرجين توأم، ينعكس نقش أحدهما على الآخر." } },
      { id: "detail/shaikha-tower-b", title: { en: "Light bands, dark glass", ar: "أشرطة فاتحة وزجاج داكن" }, body: { en: "Light horizontal bands narrow as they climb, and give way to plain glass.", ar: "أشرطة أفقية فاتحة تضيق كلما ارتفعت، ثم تفسح المجال لزجاج أملس." } },
      { id: "detail/shaikha-tower-c", title: { en: "A name you can read", ar: "اسم يُقرأ من بعيد" }, body: { en: "It runs down the white side in English and crowns the glass in Arabic.", ar: "ينزل على الجانب الأبيض بالإنجليزية، ويعلو الزجاج بالعربية." } },
    ],
    views: [{ id: S + "photo-twins", at: "whole" }, { id: S + "photo-skyline", at: "air" }, { id: S + "ig-crown", at: "crown" }, { id: S + "exterior-aerial-coast", at: "bay" }, { id: S + "photo-evening", at: "evening" }, { id: S + "ig-gardens", at: "gardens" }, { id: S + "photo-crowns", at: "side" }, { id: S + "photo-white-face", at: "street" }, { id: S + "ig-facade-up", at: "up" }, { id: S + "ig-car-park", at: "parking" }, { id: S + "ig-fitted-unit", at: "unit", inside: true }, { id: S + "ig-retail-unit", at: "unit", inside: true }],
  },
  "downtown-tower": {
    name: { en: "Downtown", ar: "داون تاون" },
    hero: { kind: "ledge", shots: [[D + "photo-whole", 0.5], [D + "photo-rooftop", 0.5]] },
    tone: "#1b1a17",
    features: [
      { id: "detail/downtown-tower-a", title: { en: "Glass beside white", ar: "زجاج بجوار البياض" }, body: { en: "A slim glass front, held by a tall white wall that carries the name.", ar: "واجهة زجاجية نحيلة يحدها جدار أبيض عالٍ يحمل الاسم." } },
      { id: "detail/downtown-tower-b", title: { en: "A line of openings", ar: "خط من الفتحات" }, body: { en: "It climbs between two plain walls, from the base towards the top.", ar: "يصعد بين جدارين أملسين من القاعدة نحو القمة." } },
      { id: "detail/downtown-tower-c", title: { en: "A broad base", ar: "قاعدة عريضة" }, body: { en: "Large square windows face the street. Valet parking and a multi-storey car park serve the tower.", ar: "نوافذ مربعة كبيرة على الشارع، مع خدمة صف السيارات ومبنى مواقف متعدد الأدوار." } },
    ],
    views: [{ id: D + "photo-whole", at: "whole" }, { id: D + "photo-rooftop", at: "roof" }, { id: D + "photo-arrival", at: "entrance" }, { id: D + "ig-base", at: "podium" }, { id: D + "ig-entrance", at: "forecourt" }, { id: D + "ig-avenue", at: "below" }, { id: D + "ig-car-park", at: "publicParking" }],
  },
  "pearl-tower-1": {
    name: { en: "Pearl 1", ar: "اللؤلؤة ١" },
    hero: { kind: "night", dark: true, shots: [["riwaq/pearl-tower-1", 0.6], [P + "ig-lobby", 0.5]] },
    tone: "#1b1a17",
    features: [
      { id: "detail/pearl-tower-1-a", title: { en: "Two dark towers", ar: "برجان داكنان" }, body: { en: "Pearl 1 and Pearl 2 stand side by side, almost the same.", ar: "يقف برجا اللؤلؤة ١ و٢ جنبًا إلى جنب، متشابهين تقريبًا." } },
      { id: "detail/pearl-tower-1-b", title: { en: "A curved crown", ar: "تاج منحنٍ" }, body: { en: "A pale edge rises in a curve at the top of the glass.", ar: "حافة فاتحة ترتفع بانحناءة أعلى الزجاج." } },
      { id: "detail/pearl-tower-1-c", title: { en: "In the Pearl Towers", ar: "في برجي اللؤلؤة" }, body: { en: "Lines of light and dark slats lead to a reception. The two towers share this photograph.", ar: "خطوط من الضوء وشرائح داكنة تقود إلى الاستقبال. الصورة مشتركة بين البرجين." } },
    ],
    views: [{ id: P + "photo-dusk", at: "evening" }, { id: P + "ig-beside-al-jawhara", at: "air" }, { id: P + "ig-twin-aerial", at: "city" }, { id: P + "ig-lobby", at: "lobby", inside: true }, { id: P + "ig-reception-desk", at: "reception", inside: true }, { id: P + "ig-kuwait-relief", at: "waiting", inside: true }, { id: P + "ig-boardroom", at: "boardroom", inside: true }, { id: P + "ig-office", at: "office", inside: true }, { id: P + "ig-executive", at: "executive", inside: true }, { id: P + "ig-office-view", at: "window", inside: true }, { id: P + "ig-corridor", at: "corridor", inside: true }, { id: P + "ig-shop", at: "unit", inside: true }],
  },
  "pearl-tower-2": {
    name: { en: "Pearl 2", ar: "اللؤلؤة ٢" },
    hero: { kind: "street", shots: [["riwaq/pearl-tower-2", 0.45]] },
    tone: "#1b1a17",
    features: [
      { id: "detail/pearl-tower-2-a", title: { en: "White wall, dark glass", ar: "جدار أبيض وزجاج داكن" }, body: { en: "A plain white side carries the name in English down the avenue.", ar: "جانب أبيض أملس يحمل الاسم بالإنجليزية على امتداد الشارع." } },
      { id: "detail/pearl-tower-2-b", title: { en: "Open to the street", ar: "مفتوح على الشارع" }, body: { en: "Shops and restaurants sit in a low white base with square openings.", ar: "محلات ومطاعم في قاعدة بيضاء منخفضة بفتحات مربعة." } },
      { id: "detail/pearl-tower-2-c", title: { en: "In the Pearl Towers", ar: "في برجي اللؤلؤة" }, body: { en: "Dark slats and small round lights cross a lobby ceiling. The two towers share this photograph.", ar: "شرائح داكنة وأضواء صغيرة مستديرة تعبر سقف البهو. الصورة مشتركة بين البرجين." } },
    ],
    views: [{ id: P + "photo-avenue", at: "avenue" }, { id: P + "ig-pearls-coast", at: "bay" }, { id: P + "ig-pearls-sea", at: "air" }, { id: P + "photo-dusk", at: "evening" }, { id: P + "ig-lobby-wide", at: "lobby", inside: true }, { id: P + "ig-kuwait-relief", at: "waiting", inside: true }, { id: P + "ig-reception-desk", at: "reception", inside: true }, { id: P + "ig-office", at: "office", inside: true }, { id: P + "ig-boardroom", at: "boardroom", inside: true }, { id: P + "ig-executive", at: "executive", inside: true }, { id: P + "ig-small-office", at: "office", inside: true }, { id: P + "ig-office-view", at: "window", inside: true }],
  },
  "silk-tower": {
    name: { en: "Silk", ar: "الحرير" },
    hero: { kind: "curve", dark: true, shots: [[K + "photo-front", 0.45]] },
    tone: "#1b1a17",
    features: [
      { id: "detail/silk-tower-a", title: { en: "The curve", ar: "المنحنى" }, body: { en: "A ribbon of glass bends across the whole front, like a length of silk.", ar: "شريط من الزجاج ينثني على الواجهة كلها كقطعة من الحرير." } },
      { id: "detail/silk-tower-b", title: { en: "Bands around the corner", ar: "أشرطة حول الزاوية" }, body: { en: "Pale lines and dark glass turn the corner without a break.", ar: "خطوط فاتحة وزجاج داكن تلتف حول الزاوية دون انقطاع." } },
      { id: "detail/silk-tower-c", title: { en: "A different side", ar: "وجه آخر" }, body: { en: "From the next street the same line steps down the building.", ar: "من الشارع المجاور ينزل الخط نفسه على المبنى بتدرج." } },
    ],
    views: [{ id: K + "photo-crown", at: "crown" }, { id: K + "photo-front", at: "corner" }, { id: K + "photo-curves", at: "street" }, { id: K + "photo-corner", at: "side" }],
  },
  "salwa-tower": {
    name: { en: "Salwa", ar: "سلوى" },
    hero: { kind: "climb", shots: [["riwaq/salwa-tower", 0.438], [W + "photo-up", 0.5], [W + "ig-reception", 0.5]] },
    tone: "#1b1a17",
    features: [
      { id: "detail/salwa-tower-a", title: { en: "Lines in the glass", ar: "خطوط على الزجاج" }, body: { en: "Pale fins of different lengths cross the façade, all the way up.", ar: "زعانف فاتحة بأطوال مختلفة تعبر الواجهة حتى أعلاها." } },
      { id: "detail/salwa-tower-b", title: { en: "A folded entrance", ar: "مدخل منكسر الخطوط" }, body: { en: "The same lines fold above the doors, over a row of white columns.", ar: "تنكسر الخطوط نفسها فوق الأبواب، أعلى صف من الأعمدة البيضاء." } },
      { id: "detail/salwa-tower-c", title: { en: "The reception", ar: "بهو الاستقبال" }, body: { en: "Dark lines in a pale polished floor lead to the desk.", ar: "خطوط داكنة في أرضية فاتحة لامعة تقود إلى مكتب الاستقبال." } },
    ],
    views: [{ id: W + "ig-city", at: "city" }, { id: W + "photo-palms", at: "avenue" }, { id: W + "ig-liberation", at: "liberation" }, { id: W + "ig-aerial-stadium", at: "air" }, { id: W + "photo-facade", at: "street" }, { id: W + "photo-up", at: "up" }, { id: W + "photo-entrance", at: "entrance" }, { id: W + "ig-shopfront", at: "shopfront" }, { id: W + "ig-arcade", at: "arcade" }, { id: W + "ig-aerial-signage", at: "roof" }, { id: W + "ig-reception", at: "reception", inside: true }, { id: W + "ig-sign", at: "sign", inside: true }, { id: W + "ig-lift-lobby", at: "lifts", inside: true }, { id: W + "ig-corner-unit", at: "unit", inside: true }, { id: W + "ig-retail-unit", at: "unit", inside: true }],
  },
};
