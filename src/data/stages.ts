import type { L10n } from "./types";

/**
 * Art direction, one entry per tower. Photographs keep the colours they were taken in.
 *  hero   the opening of its own page. "full": landscape photograph edge to edge. "split": portrait photograph beside the name.
 *  scene  its chapter in the homepage sequence (components/Seven.tsx, styles .sc-*); every tower has its own composition
 *  tone   the ground of its page, taken from the building itself (glass, bronze, night, madder)
 *  views  the places the visitor can stand, outside first, then inside (components/Explore.tsx). Real photographs only, always whole
 *  sign   the one thing that sets the tower apart, from the company profile, in a composition of its own (components/Sign.tsx)
 *  flow   the order in which its page tells it
 * A shot can name another photograph (m) and focal point (mf) for tall screens.
 */
export interface Shot { id: string; focus?: string; m?: string; mf?: string }
export interface View { id: string; at: keyof (typeof import("./views"))["views"]; inside?: true }
export interface Sign { kind: "wide" | "pair" | "tall" | "curve"; ids: string[]; title: L10n; body: L10n }
export interface Stage {
  name: L10n;
  hero: Shot & { kind: "full" | "split" };
  scene: { kind: "avenue" | "ledge" | "night" | "dusk" | "climb"; main: Shot; side?: string; from: [number, number] };
  /** The photograph of the "next tower" link, when the opening one is too narrow for it. */
  next?: Shot; film?: string;
  tone: string; views: View[]; sign: Sign; flow: Array<"sign" | "explore" | "film">;
}

const S = "shaikha-tower/", D = "downtown-tower/", P = "pearl-towers/", W = "salwa-tower/", J = "al-jawhara-tower/", K = "silk-tower/";

export const stages: Record<string, Stage> = {
  "al-jawhara-tower": {
    name: { en: "Al Jawhara", ar: "الجوهرة" },
    hero: { kind: "full", id: J + "photo-avenue", focus: "50% 22%", m: J + "photo-corner", mf: "50% 30%" },
    scene: { kind: "avenue", main: { id: J + "photo-avenue", focus: "50% 14%", m: J + "photo-corner", mf: "50% 20%" }, from: [0.6, 0.45] },
    film: "al-jawhara-aerial",
    tone: "#14393f", flow: ["sign", "explore", "film"],
    sign: { kind: "wide", ids: [J + "photo-street"], title: { en: "Shops and cafés at the door", ar: "محلات ومطاعم عند المدخل" },
      body: { en: "The tower stands directly on Ali Al-Salem Street. Restaurants and shops open onto the pavement, and the reception and concierge lead to the offices above them.", ar: "يقف البرج مباشرة على شارع علي السالم. تفتح المطاعم والمحلات على الرصيف، ويقود البهو والكونسيرج إلى المكاتب فوقها." } },
    views: [{ id: J + "photo-avenue", at: "avenue" }, { id: J + "photo-corner", at: "corner" }, { id: J + "photo-palm", at: "side" }, { id: J + "photo-street", at: "street" }, { id: J + "photo-terrace", at: "terrace" }, { id: J + "ig-lattice-sea", at: "air" }, { id: J + "ig-retail-unit", at: "unit", inside: true }],
  },
  "shaikha-tower": {
    name: { en: "Shaikha", ar: "شيخة" },
    hero: { kind: "full", id: S + "photo-evening", focus: "50% 40%", m: S + "photo-skyline", mf: "50% 30%" },
    scene: { kind: "avenue", main: { id: S + "photo-evening", focus: "50% 40%", m: S + "photo-skyline", mf: "50% 30%" }, from: [0.5, 0.4] },
    film: "shaikha-tower",
    tone: "#172f5e", flow: ["explore", "sign", "film"],
    sign: { kind: "pair", ids: [S + "photo-twins", S + "photo-skyline"], title: { en: "Two towers, side by side", ar: "برجان جنبًا إلى جنب" },
      body: { en: "Shaikha is designed as a pair. Its name runs down the white face in English and crowns the glass in Arabic, so it is read from the street and from the air.", ar: "صُمم برج شيخة توأمًا. ينزل اسمه بالإنجليزية على الواجهة البيضاء، ويعلو الزجاج بالعربية، فيُقرأ من الشارع ومن الجو." } },
    views: [{ id: S + "photo-evening", at: "evening" }, { id: S + "photo-twins", at: "twins" }, { id: S + "photo-skyline", at: "air" }, { id: S + "photo-crowns", at: "crown" }, { id: S + "photo-white-face", at: "street" }, { id: S + "ig-facade-up", at: "up" }, { id: S + "ig-retail-unit", at: "unit", inside: true }],
  },
  "downtown-tower": {
    name: { en: "Downtown", ar: "داون تاون" },
    hero: { kind: "split", id: D + "photo-rooftop", focus: "50% 12%" },
    scene: { kind: "ledge", main: { id: D + "photo-rooftop", focus: "50% 12%" }, side: D + "photo-front", from: [0.72, 0.42] },
    next: { id: D + "photo-front", focus: "50% 10%", m: D + "photo-rooftop", mf: "50% 12%" },
    tone: "#3a2a1c", flow: ["sign", "explore"],
    sign: { kind: "tall", ids: [D + "photo-arrival"], title: { en: "Drive up, and leave the car", ar: "تصل بسيارتك وتتركها" },
      body: { en: "There is valet parking, and a multi-storey car park. Al Hamra Tower and Al Raya Tower stand opposite, in the business hub of Sharq.", ar: "خدمة صف سيارات، ومبنى مواقف متعدد الأدوار. ويقابلك برجا الحمراء والراية في مركز أعمال شرق." } },
    views: [{ id: D + "photo-rooftop", at: "roof" }, { id: D + "photo-front", at: "street" }, { id: D + "photo-arrival", at: "entrance" }, { id: D + "ig-entrance", at: "forecourt" }],
  },
  "pearl-tower-1": {
    name: { en: "Pearl 1", ar: "اللؤلؤة ١" },
    hero: { kind: "split", id: P + "photo-avenue", focus: "50% 30%" },
    scene: { kind: "night", main: { id: P + "photo-avenue", focus: "50% 40%" }, side: P + "ig-lobby", from: [0.3, 0.45] },
    film: "pearl-tower-1",
    tone: "#1d1b19", flow: ["explore", "sign", "film"],
    sign: { kind: "tall", ids: [P + "ig-lobby"], title: { en: "Quiet above a busy street", ar: "هدوء فوق شارع نابض" },
      body: { en: "The offices look over the main street from a quiet working environment. High-speed elevators and a fiber-optic network serve the tower.", ar: "تطل المكاتب على الشارع الرئيسي من بيئة عمل هادئة. وتخدم البرج مصاعد سريعة وشبكة ألياف ضوئية." } },
    views: [{ id: P + "ig-lobby", at: "lobby", inside: true }, { id: P + "ig-reception-desk", at: "reception", inside: true }, { id: P + "ig-executive", at: "executive", inside: true }, { id: P + "ig-boardroom", at: "boardroom", inside: true }, { id: P + "ig-office", at: "office", inside: true }, { id: P + "ig-kuwait-relief", at: "waiting", inside: true }, { id: P + "ig-office-view", at: "window", inside: true }, { id: P + "photo-avenue", at: "avenue" }, { id: P + "ig-beside-al-jawhara", at: "air" }],
  },
  "pearl-tower-2": {
    name: { en: "Pearl 2", ar: "اللؤلؤة ٢" },
    hero: { kind: "full", id: P + "photo-dusk", focus: "50% 12%", mf: "46% 40%" },
    scene: { kind: "dusk", main: { id: P + "photo-dusk", focus: "50% 10%", mf: "46% 40%" }, from: [0.5, 0.5] },
    film: "pearl-tower-2",
    tone: "#2c3a52", flow: ["sign", "film", "explore"],
    sign: { kind: "pair", ids: [P + "ig-twin-podium", P + "ig-twin-aerial"], title: { en: "One of a pair", ar: "أحد برجين متجاورين" },
      body: { en: "Pearl 1 and Pearl 2 rise from the same podium on Ali Al-Salem Street. A company that needs more room can see both in one visit.", ar: "يرتفع برجا اللؤلؤة ١ و٢ من قاعدة واحدة على شارع علي السالم. والشركة التي تحتاج مساحة أكبر تعاين الاثنين في زيارة واحدة." } },
    views: [{ id: P + "photo-dusk", at: "evening" }, { id: P + "ig-twin-podium", at: "podium" }, { id: P + "ig-twin-aerial", at: "air" }, { id: P + "ig-pearls-sea", at: "bay" }, { id: P + "ig-lobby-wide", at: "lobby", inside: true }],
  },
  "silk-tower": {
    name: { en: "Silk", ar: "الحرير" },
    hero: { kind: "split", id: K + "photo-front", focus: "50% 0%" },
    scene: { kind: "ledge", main: { id: K + "photo-front", focus: "50% 0%" }, side: K + "collage-crown-signage", from: [0.72, 0.42] },
    tone: "#1f3140", flow: ["sign", "explore"],
    sign: { kind: "curve", ids: [K + "photo-curves"], title: { en: "Glass that bends", ar: "زجاج ينحني" },
      body: { en: "Curved curtain walls fold across the front of the tower. Behind them are executive boardrooms and shared meeting suites, fully equipped, with showrooms at street level.", ar: "تنثني الواجهات الزجاجية على مقدمة البرج. وخلفها قاعات اجتماعات تنفيذية وأجنحة اجتماعات مشتركة مجهزة بالكامل، ومعارض على مستوى الشارع." } },
    views: [{ id: K + "photo-front", at: "corner" }, { id: K + "photo-curves", at: "street" }, { id: K + "photo-corner", at: "side" }, { id: K + "collage-crown-signage", at: "crown" }],
  },
  "salwa-tower": {
    name: { en: "Salwa", ar: "سلوى" },
    hero: { kind: "split", id: W + "photo-palms", focus: "45% 40%" },
    scene: { kind: "climb", main: { id: W + "photo-up", focus: "50% 60%" }, side: W + "ig-aerial-signage", from: [0.25, 0.4] },
    film: "salwa-tower",
    tone: "#571517", flow: ["explore", "sign", "film"],
    sign: { kind: "wide", ids: [W + "photo-entrance"], title: { en: "Offices divided to suit you", ar: "مكاتب تُقسَّم كما تريد" },
      body: { en: "Floors can be partitioned to the tenant's needs. The building is managed by an automated system, with energy-efficient climate control, and is easy to reach from the highways.", ar: "يمكن تقسيم الأدوار حسب حاجة المستأجر. ويُدار المبنى بنظام آلي مع تكييف موفّر للطاقة، ويسهل الوصول إليه من الطرق السريعة." } },
    views: [{ id: W + "photo-palms", at: "avenue" }, { id: W + "photo-facade", at: "street" }, { id: W + "photo-up", at: "up" }, { id: W + "photo-entrance", at: "entrance" }, { id: W + "ig-aerial-stadium", at: "air" }, { id: W + "ig-liberation", at: "side" }, { id: W + "ig-reception", at: "reception", inside: true }, { id: W + "ig-sign", at: "sign", inside: true }, { id: W + "ig-lift-lobby", at: "lifts", inside: true }, { id: W + "ig-retail-unit", at: "unit", inside: true }],
  },
};
