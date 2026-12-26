import type { Property } from "./types";

/**
 * What every tower offers. The company (December 2026): all seven provide the same things, and nothing is tied to one tower.
 * So it is written once, here; a tower's own entry holds only its place, its look and its photographs.
 */
const offer: Pick<Property, "propertyType" | "spaceTypes"> = {
  propertyType: { en: "Offices, shops, showrooms and restaurants", ar: "مكاتب ومحلات ومعارض ومطاعم" },
  spaceTypes: ["office", "full-floor", "headquarters", "retail", "showroom", "dining"],
};
const offerSpec: Pick<Property["spec"], "building" | "services"> = {
  building: {
    en: ["Grand reception", "Shops, showrooms and restaurants at street level", "Offices partitioned to need", "Efficient, contemporary floor layouts", "High-end finishes", "Panoramic views", "Quiet working environment"],
    ar: ["بهو استقبال فخم", "محلات ومعارض ومطاعم على مستوى الشارع", "مكاتب قابلة للتقسيم", "مخططات طوابق معاصرة وفعّالة", "تشطيبات راقية", "إطلالات بانورامية", "بيئة عمل هادئة"],
  },
  services: {
    en: ["Staffed concierge lobby", "24/7 security and surveillance", "Dedicated tenant parking", "Valet parking", "Multi-storey car park", "High-speed elevators", "Fiber-optic network", "Executive boardrooms", "Fully equipped shared meeting suites", "Facility management", "Automated building management", "Energy-efficient climate control"],
    ar: ["كونسيرج في البهو", "أمن ومراقبة على مدار الساعة", "مواقف مخصصة للمستأجرين", "خدمة صف السيارات", "مبنى مواقف متعدد الأدوار", "مصاعد سريعة", "شبكة ألياف ضوئية", "قاعات اجتماعات تنفيذية", "أجنحة اجتماعات مشتركة مجهزة بالكامل", "إدارة مرافق", "نظام آلي لإدارة المبنى", "تكييف موفّر للطاقة"],
  },
};

/**
 * THE single source of truth for the portfolio.
 * Facts are taken from the official company profile; nothing here is invented
 * (no floor counts, heights, rents, tenants or occupancy). Arabic copy is a
 * professional draft intended for final client review — edit it here only.
 * Coordinates: tools/city_map.py explains how each position was found.
 *
 * To move to a CMS/database later, replace the export with a fetch that returns
 * the same `Property[]` shape (see README > Data architecture).
 */
export const properties: Property[] = [
  {
    slug: "al-jawhara-tower",
    index: "01",
    name: { en: "Al Jawhara Tower", ar: "برج الجوهرة" },
    district: "qibla",
    address: { en: "Al-Qibla, Block 11, Ali Al-Salem Street", ar: "القبلة، قطعة ١١، شارع علي السالم" },
    tagline: { en: "The company's own address, on Ali Al-Salem Street.", ar: "عنوان الشركة نفسها على شارع علي السالم." },
    lead: { en: "Al Jawhara Tower is the headquarters of Jawhara Al-Shuwaikh, with a direct front on Ali Al-Salem Street. Offices, full floors, shops, showrooms and restaurant space can all be leased here.", ar: "برج الجوهرة هو المقر الرئيسي لجوهرة الشويخ، وواجهته مباشرة على شارع علي السالم. ويمكن فيه استئجار مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم." },
    ...offer,
    spec: { ...offerSpec,
      location: { en: ["Direct frontage on Ali Al-Salem Street"], ar: ["واجهة مباشرة على شارع علي السالم"] },
    },
    media: {
      hero: "al-jawhara-tower/exterior-aerial-sea",
    },
    coordinates: { lat: 29.3682, lng: 47.97014, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Al Jawhara Tower — Offices for rent in Al-Qibla, Kuwait City",
        description: "Offices, full floors, shops, showrooms and restaurant space for rent on Ali Al-Salem Street, Al-Qibla. Ask on WhatsApp what is available.",
      },
      ar: {
        title: "برج الجوهرة — مكاتب للإيجار في القبلة، مدينة الكويت",
        description: "مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم للإيجار على شارع علي السالم في القبلة. اسأل عن المتاح عبر واتساب.",
      },
    },
  },
  {
    slug: "shaikha-tower",
    index: "02",
    name: { en: "Shaikha Tower", ar: "برج شيخة" },
    district: "qibla",
    address: { en: "Al-Qibla District, Kuwait City", ar: "منطقة القبلة، مدينة الكويت" },
    tagline: { en: "A twin-tower design in the heart of Al-Qibla.", ar: "تصميم لبرجين توأم في قلب القبلة." },
    lead: { en: "Shaikha Tower stands at the centre of Al-Qibla, one of a pair whose patterns mirror each other. Offices, full floors, shops, showrooms and restaurant space can all be leased here.", ar: "يقف برج شيخة في وسط القبلة، وهو أحد برجين توأم ينعكس نقش أحدهما على الآخر. ويمكن فيه استئجار مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم." },
    ...offer,
    spec: { ...offerSpec,
      location: { en: ["The heart of Al-Qibla"], ar: ["قلب منطقة القبلة"] },
    },
    media: {
      hero: "shaikha-tower/exterior-twin-signage",
    },
    coordinates: { lat: 29.36954, lng: 47.97088, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Shaikha Tower — Offices for rent in Al-Qibla, Kuwait City",
        description: "Offices, full floors, shops, showrooms and restaurant space for rent in the heart of Al-Qibla, Kuwait City. Ask on WhatsApp what is available.",
      },
      ar: {
        title: "برج شيخة — مكاتب للإيجار في القبلة، مدينة الكويت",
        description: "مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم للإيجار في قلب القبلة بمدينة الكويت. اسأل عن المتاح عبر واتساب.",
      },
    },
  },
  {
    slug: "downtown-tower",
    index: "03",
    name: { en: "Downtown Tower", ar: "برج داون تاون" },
    district: "sharq",
    address: { en: "Sharq District, opposite Al Hamra Tower and Al Raya Tower", ar: "منطقة شرق، مقابل برج الحمراء وبرج الراية" },
    tagline: { en: "Opposite Al Hamra Tower, in the business hub of Sharq.", ar: "مقابل برج الحمراء، في مركز أعمال شرق." },
    lead: { en: "Downtown Tower faces the Al Hamra and Al Raya towers, in the business hub of Sharq. Offices, full floors, shops, showrooms and restaurant space can all be leased here.", ar: "يقابل برج داون تاون برجي الحمراء والراية، في مركز أعمال شرق. ويمكن فيه استئجار مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم." },
    ...offer,
    spec: { ...offerSpec,
      location: { en: ["Opposite Al Hamra Tower and Al Raya Tower"], ar: ["مقابل برج الحمراء وبرج الراية"] },
    },
    media: {
      hero: "downtown-tower/exterior-street",
    },
    coordinates: { lat: 29.37856, lng: 47.9907, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Downtown Tower — Offices for rent in Sharq, Kuwait City",
        description: "Offices, full floors, shops, showrooms and restaurant space for rent in Sharq, opposite Al Hamra Tower. Ask on WhatsApp what is available.",
      },
      ar: {
        title: "برج داون تاون — مكاتب للإيجار في شرق، مدينة الكويت",
        description: "مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم للإيجار في شرق مقابل برج الحمراء. اسأل عن المتاح عبر واتساب.",
      },
    },
  },
  {
    slug: "pearl-tower-1",
    index: "04",
    name: { en: "Pearl Tower 1", ar: "برج اللؤلؤة ١" },
    district: "qibla",
    address: { en: "Al-Qibla, Block 11, Ali Al-Salem Street", ar: "القبلة، قطعة ١١، شارع علي السالم" },
    tagline: { en: "The first of two towers, side by side on Ali Al-Salem Street.", ar: "أول برجين متجاورين على شارع علي السالم." },
    lead: { en: "Pearl Tower 1 looks out over Ali Al-Salem Street, side by side with Pearl Tower 2. Offices, full floors, shops, showrooms and restaurant space can all be leased here.", ar: "يطل برج اللؤلؤة ١ على شارع علي السالم، بجوار برج اللؤلؤة ٢. ويمكن فيه استئجار مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم." },
    ...offer,
    spec: { ...offerSpec,
      location: { en: ["Beside Pearl Tower 2"], ar: ["بجوار برج اللؤلؤة ٢"] },
    },
    media: {
      hero: "pearl-towers/photo-dusk",
    },
    coordinates: { lat: 29.36712, lng: 47.9699, precision: "street" },
    twin: "pearl-tower-2",
    units: [],
    seo: {
      en: {
        title: "Pearl Tower 1 — Offices on Ali Al-Salem Street, Al-Qibla",
        description: "Offices, full floors, shops, showrooms and restaurant space for rent in the first of the two Pearl towers on Ali Al-Salem Street, Al-Qibla. Ask on WhatsApp what is available.",
      },
      ar: {
        title: "برج اللؤلؤة ١ — مكاتب على شارع علي السالم، القبلة",
        description: "مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم للإيجار في أول برجي اللؤلؤة على شارع علي السالم في القبلة. اسأل عن المتاح عبر واتساب.",
      },
    },
  },
  {
    slug: "pearl-tower-2",
    index: "05",
    name: { en: "Pearl Tower 2", ar: "برج اللؤلؤة ٢" },
    district: "qibla",
    address: { en: "Al-Qibla, Block 11, Ali Al-Salem Street", ar: "القبلة، قطعة ١١، شارع علي السالم" },
    tagline: { en: "The second of the pair, on the same street.", ar: "ثاني البرجين، على الشارع نفسه." },
    lead: { en: "Pearl Tower 2 stands beside Pearl Tower 1 and shares its address and its geometric design. Offices, full floors, shops, showrooms and restaurant space can all be leased here.", ar: "يقف برج اللؤلؤة ٢ بجوار برج اللؤلؤة ١، ويشاركه العنوان والتصميم الهندسي. ويمكن فيه استئجار مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم." },
    ...offer,
    spec: { ...offerSpec,
      location: { en: ["Beside Pearl Tower 1"], ar: ["بجوار برج اللؤلؤة ١"] },
    },
    media: {
      hero: "pearl-towers/photo-avenue",
    },
    coordinates: { lat: 29.36703, lng: 47.96986, precision: "street" },
    twin: "pearl-tower-1",
    units: [],
    seo: {
      en: {
        title: "Pearl Tower 2 — Offices on Ali Al-Salem Street, Al-Qibla",
        description: "Offices, full floors, shops, showrooms and restaurant space for rent in the second of the two Pearl towers on Ali Al-Salem Street, Al-Qibla. Ask on WhatsApp what is available.",
      },
      ar: {
        title: "برج اللؤلؤة ٢ — مكاتب على شارع علي السالم، القبلة",
        description: "مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم للإيجار في ثاني برجي اللؤلؤة على شارع علي السالم في القبلة. اسأل عن المتاح عبر واتساب.",
      },
    },
  },
  {
    slug: "silk-tower",
    index: "06",
    name: { en: "Silk Tower", ar: "برج الحرير" },
    district: "sharq",
    address: { en: "Sharq District, Jaber Al-Mubarak Street", ar: "منطقة شرق، شارع جابر المبارك" },
    tagline: { en: "Curved glass beside the banking quarter.", ar: "زجاج منحني بجوار حي المصارف." },
    lead: { en: "Glass curves fold across the front of Silk Tower, above Jaber Al-Mubarak Street and beside the banking quarter. Offices, full floors, shops, showrooms and restaurant space can all be leased here.", ar: "تنثني منحنيات الزجاج على واجهة برج الحرير، فوق شارع جابر المبارك وبجوار حي المصارف. ويمكن فيه استئجار مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم." },
    ...offer,
    spec: { ...offerSpec,
      location: { en: ["Beside the banking quarter", "Rapid transport links"], ar: ["بجوار حي المصارف", "وصلات نقل سريعة"] },
    },
    media: {
      hero: "silk-tower/exterior-street-a",
    },
    coordinates: { lat: 29.38383, lng: 47.98867, precision: "street" },
    units: [],
    seo: {
      en: {
        title: "Silk Tower — Offices for rent in Sharq, Kuwait City",
        description: "Offices, full floors, shops, showrooms and restaurant space for rent on Jaber Al-Mubarak Street, Sharq, beside the banking quarter. Ask on WhatsApp what is available.",
      },
      ar: {
        title: "برج الحرير — مكاتب للإيجار في شرق، مدينة الكويت",
        description: "مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم للإيجار على شارع جابر المبارك في شرق، بجوار حي المصارف. اسأل عن المتاح عبر واتساب.",
      },
    },
  },
  {
    slug: "salwa-tower",
    index: "07",
    name: { en: "Salwa Tower", ar: "برج سلوى" },
    district: "qibla",
    address: { en: "Al-Qibla, Abdulaziz Hamad Al-Saqr Street", ar: "القبلة، شارع عبدالعزيز حمد الصقر" },
    tagline: { en: "On Abdulaziz Hamad Al-Saqr Street, close to the highways.", ar: "على شارع عبدالعزيز حمد الصقر، قرب الطرق السريعة." },
    lead: { en: "Salwa Tower is easily reached from the highways and main roads, on Abdulaziz Hamad Al-Saqr Street. Offices, full floors, shops, showrooms and restaurant space can all be leased here.", ar: "يسهل الوصول إلى برج سلوى من الطرق السريعة والرئيسية، على شارع عبدالعزيز حمد الصقر. ويمكن فيه استئجار مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم." },
    ...offer,
    spec: { ...offerSpec,
      location: { en: ["Easy access from highways and main roads"], ar: ["وصول سهل من الطرق السريعة والرئيسية"] },
    },
    media: {
      hero: "salwa-tower/exterior-street-palms",
    },
    coordinates: { lat: 29.36754, lng: 47.97651, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Salwa Tower — Offices for rent in Al-Qibla, Kuwait City",
        description: "Offices, full floors, shops, showrooms and restaurant space for rent on Abdulaziz Hamad Al-Saqr Street, Al-Qibla. Ask on WhatsApp what is available.",
      },
      ar: {
        title: "برج سلوى — مكاتب للإيجار في القبلة، مدينة الكويت",
        description: "مكاتب وأدوار كاملة ومحلات ومعارض ومساحات للمطاعم للإيجار على شارع عبدالعزيز حمد الصقر في القبلة. اسأل عن المتاح عبر واتساب.",
      },
    },
  },
];

export const bySlug = (slug?: string) => properties.find((p) => p.slug === slug);
