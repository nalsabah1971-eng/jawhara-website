import type { L10n } from "./types";

/**
 * Art direction, one entry per tower. Exteriors are shown as black-and-white prints, rooms in colour.
 *  hero   the opening of its own page: one to three windows, a different composition for each tower (styles/riwaq.css, .hero-*).
 *         axis: where the tower stands in the photograph, so that a narrower window stays centred on it. dark: the page opens on its tone
 *  scene  its chapter on the homepage (components/Seven.tsx, styles .sc-*). from: the point its window opens at
 *  tone   the dark ground of its page: black, or madder for Salwa
 *  views  the places the visitor can stand, outside first, then inside (components/Explore.tsx). Real photographs only, always whole
 *  sign   the one thing that sets the tower apart, from the company profile, in a composition of its own (components/Sign.tsx)
 *  flow   the order in which its page tells it
 */
export interface Shot { id: string; focus?: string; m?: string; mf?: string }
export interface View { id: string; at: keyof (typeof import("./views"))["views"]; inside?: true }
export interface Sign { kind: "wide" | "pair" | "tall" | "curve"; ids: string[]; title: L10n; body: L10n }
export interface Stage {
  name: L10n;
  hero: { kind: "avenue" | "pair" | "ledge" | "night" | "street" | "curve" | "climb"; dark?: true; shots: [id: string, axis: number][] };
  scene: { kind: "avenue" | "ledge" | "gulf" | "night" | "dusk" | "curve" | "climb"; main: Shot; side?: string; from: [number, number] };
  tone: string; views: View[]; sign: Sign; flow: Array<"sign" | "explore">;
}

const S = "shaikha-tower/", D = "downtown-tower/", P = "pearl-towers/", W = "salwa-tower/", J = "al-jawhara-tower/", K = "silk-tower/";

export const stages: Record<string, Stage> = {
  "al-jawhara-tower": {
    name: { en: "Al Jawhara", ar: "الجوهرة" },
    hero: { kind: "avenue", shots: [["riwaq/al-jawhara-tower", 0.454]] },
    scene: { kind: "avenue", main: { id: J + "photo-avenue", focus: "50% 0%", m: "riwaq/al-jawhara-tower", mf: "43% 0%" }, from: [0.58, 0.45] },
    tone: "#1b1a17", flow: ["sign", "explore"],
    sign: { kind: "wide", ids: [J + "photo-street"], title: { en: "Shops and restaurants at the door", ar: "محلات ومطاعم عند المدخل" },
      body: { en: "The tower stands directly on Ali Al-Salem Street. Restaurants and shops open onto the pavement, and the reception and concierge lead to the offices above them.", ar: "يقف البرج مباشرة على شارع علي السالم. تفتح المطاعم والمحلات على الرصيف، ويقود البهو والكونسيرج إلى المكاتب فوقها." } },
    views: [{ id: J + "photo-avenue", at: "avenue" }, { id: J + "photo-corner", at: "corner" }, { id: J + "photo-palm", at: "side" }, { id: J + "photo-street", at: "street" }, { id: J + "photo-terrace", at: "terrace" }, { id: J + "ig-lattice-sea", at: "air" }, { id: J + "ig-retail-unit", at: "unit", inside: true }],
  },
  "shaikha-tower": {
    name: { en: "Shaikha", ar: "شيخة" },
    hero: { kind: "pair", shots: [[S + "photo-twins", 0.46], [S + "photo-crowns", 0.5]] },
    scene: { kind: "ledge", main: { id: S + "photo-skyline", focus: "50% 0%", mf: "50% 6%" }, side: S + "photo-twins", from: [0.74, 0.42] },
    tone: "#1b1a17", flow: ["explore", "sign"],
    sign: { kind: "pair", ids: [S + "photo-twins", S + "photo-skyline"], title: { en: "Two towers, side by side", ar: "برجان جنبًا إلى جنب" },
      body: { en: "Shaikha is designed as a pair. Its name runs down the white face in English and crowns the glass in Arabic, so it is read from the street and from the air.", ar: "صُمم برج شيخة توأمًا. ينزل اسمه بالإنجليزية على الواجهة البيضاء، ويعلو الزجاج بالعربية، فيُقرأ من الشارع ومن الجو." } },
    views: [{ id: S + "photo-evening", at: "evening" }, { id: S + "photo-twins", at: "twins" }, { id: S + "photo-skyline", at: "air" }, { id: S + "photo-crowns", at: "crown" }, { id: S + "photo-white-face", at: "street" }, { id: S + "ig-facade-up", at: "up" }, { id: S + "ig-retail-unit", at: "unit", inside: true }],
  },
  "downtown-tower": {
    name: { en: "Downtown", ar: "داون تاون" },
    hero: { kind: "ledge", shots: [[D + "photo-rooftop", 0.5], [D + "photo-arrival", 0.5]] },
    scene: { kind: "gulf", main: { id: "riwaq/downtown-tower", focus: "50% 0%", mf: "50% 0%" }, from: [0.5, 0.4] },
    tone: "#1b1a17", flow: ["sign", "explore"],
    sign: { kind: "tall", ids: [D + "photo-arrival"], title: { en: "Drive up, and leave the car", ar: "تصل بسيارتك وتتركها" },
      body: { en: "There is valet parking, and a multi-storey car park. Al Hamra Tower and Al Raya Tower stand opposite, in the business hub of Sharq.", ar: "خدمة صف سيارات، ومبنى مواقف متعدد الأدوار. ويقابلك برجا الحمراء والراية في مركز أعمال شرق." } },
    views: [{ id: D + "photo-rooftop", at: "roof" }, { id: D + "photo-front", at: "street" }, { id: D + "photo-arrival", at: "entrance" }, { id: D + "ig-entrance", at: "forecourt" }],
  },
  "pearl-tower-1": {
    name: { en: "Pearl 1", ar: "اللؤلؤة ١" },
    hero: { kind: "night", dark: true, shots: [["riwaq/pearl-tower-1", 0.6], [P + "ig-lobby", 0.5]] },
    scene: { kind: "night", main: { id: "riwaq/pearl-tower-1", focus: "74% 0%", mf: "50% 0%" }, side: P + "ig-lobby", from: [0.26, 0.45] },
    tone: "#1b1a17", flow: ["explore", "sign"],
    sign: { kind: "tall", ids: [P + "ig-lobby"], title: { en: "Quiet above a busy street", ar: "هدوء فوق شارع نابض" },
      body: { en: "The offices look over the main street from a quiet working environment. High-speed elevators and a fiber-optic network serve the tower.", ar: "تطل المكاتب على الشارع الرئيسي من بيئة عمل هادئة. وتخدم البرج مصاعد سريعة وشبكة ألياف ضوئية." } },
    views: [{ id: P + "photo-dusk", at: "evening" }, { id: P + "ig-lobby", at: "lobby", inside: true }, { id: P + "ig-reception-desk", at: "reception", inside: true }, { id: P + "ig-executive", at: "executive", inside: true }, { id: P + "ig-boardroom", at: "boardroom", inside: true }, { id: P + "ig-office", at: "office", inside: true }, { id: P + "ig-kuwait-relief", at: "waiting", inside: true }, { id: P + "ig-office-view", at: "window", inside: true }, { id: P + "ig-beside-al-jawhara", at: "air" }],
  },
  "pearl-tower-2": {
    name: { en: "Pearl 2", ar: "اللؤلؤة ٢" },
    hero: { kind: "street", shots: [["riwaq/pearl-tower-2", 0.45]] },
    scene: { kind: "dusk", main: { id: P + "photo-avenue", focus: "50% 0%", mf: "40% 0%" }, from: [0.45, 0.45] },
    tone: "#1b1a17", flow: ["sign", "explore"],
    sign: { kind: "pair", ids: [P + "ig-twin-podium", P + "ig-twin-aerial"], title: { en: "One of a pair", ar: "أحد برجين متجاورين" },
      body: { en: "Pearl 1 and Pearl 2 rise from the same podium on Ali Al-Salem Street. A company that needs more room can see both in one visit.", ar: "يرتفع برجا اللؤلؤة ١ و٢ من قاعدة واحدة على شارع علي السالم. والشركة التي تحتاج مساحة أكبر تعاين الاثنين في زيارة واحدة." } },
    views: [{ id: P + "photo-avenue", at: "avenue" }, { id: P + "photo-dusk", at: "evening" }, { id: P + "ig-twin-podium", at: "podium" }, { id: P + "ig-twin-aerial", at: "air" }, { id: P + "ig-pearls-sea", at: "bay" }, { id: P + "ig-lobby-wide", at: "lobby", inside: true }],
  },
  "silk-tower": {
    name: { en: "Silk", ar: "الحرير" },
    hero: { kind: "curve", dark: true, shots: [[K + "photo-front", 0.45]] },
    scene: { kind: "curve", main: { id: K + "photo-curves", focus: "50% 0%", m: K + "photo-front", mf: "50% 0%" }, from: [0.45, 0.4] },
    tone: "#1b1a17", flow: ["sign", "explore"],
    sign: { kind: "curve", ids: [K + "photo-curves"], title: { en: "Glass that bends", ar: "زجاج ينحني" },
      body: { en: "Curved curtain walls fold across the front of the tower. Behind them are executive boardrooms and shared meeting suites, fully equipped, with showrooms at street level.", ar: "تنثني الواجهات الزجاجية على مقدمة البرج. وخلفها قاعات اجتماعات تنفيذية وأجنحة اجتماعات مشتركة مجهزة بالكامل، ومعارض على مستوى الشارع." } },
    views: [{ id: K + "photo-front", at: "corner" }, { id: K + "photo-curves", at: "street" }, { id: K + "photo-corner", at: "side" }, { id: K + "collage-crown-signage", at: "crown" }],
  },
  "salwa-tower": {
    name: { en: "Salwa", ar: "سلوى" },
    hero: { kind: "climb", shots: [["riwaq/salwa-tower", 0.438], [W + "photo-up", 0.5], [W + "ig-reception", 0.5]] },
    scene: { kind: "climb", main: { id: W + "photo-up", focus: "50% 60%" }, side: W + "ig-aerial-signage", from: [0.22, 0.4] },
    tone: "#571517", flow: ["explore", "sign"],
    sign: { kind: "wide", ids: [W + "photo-entrance"], title: { en: "Offices divided to suit you", ar: "مكاتب تُقسَّم كما تريد" },
      body: { en: "Floors can be partitioned to the tenant's needs. The building is managed by an automated system, with energy-efficient climate control, and is easy to reach from the highways.", ar: "يمكن تقسيم الأدوار حسب حاجة المستأجر. ويُدار المبنى بنظام آلي مع تكييف موفّر للطاقة، ويسهل الوصول إليه من الطرق السريعة." } },
    views: [{ id: W + "photo-palms", at: "avenue" }, { id: W + "photo-facade", at: "street" }, { id: W + "photo-up", at: "up" }, { id: W + "photo-entrance", at: "entrance" }, { id: W + "ig-aerial-stadium", at: "air" }, { id: W + "ig-liberation", at: "side" }, { id: W + "ig-reception", at: "reception", inside: true }, { id: W + "ig-sign", at: "sign", inside: true }, { id: W + "ig-lift-lobby", at: "lifts", inside: true }, { id: W + "ig-retail-unit", at: "unit", inside: true }],
  },
};
