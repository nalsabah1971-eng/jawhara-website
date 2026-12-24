import type { Property } from "./types";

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
    tagline: { en: "Our headquarters on Ali Al-Salem Street, with offices above shops and restaurants.", ar: "مقرّنا الرئيسي في شارع علي السالم، حيث تعلو المكاتب المحلات والمطاعم." },
    lead: { en: "Al Jawhara Tower is the headquarters of Jawhara Al-Shuwaikh. Its offices suit regional headquarters and financial consultancies; shops and restaurants open onto the street below.", ar: "برج الجوهرة هو المقر الرئيسي لجوهرة الشويخ. مكاتبه مهيأة للمقار الإقليمية ومكاتب الاستشارات المالية، وتفتح المحلات والمطاعم أسفله على الشارع." },
    propertyType: {
      en: "Administrative offices, shops and restaurants",
      ar: "مكاتب إدارية ومحلات ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    spec: {
      location: { en: ["Direct frontage on Ali Al-Salem Street"], ar: ["واجهة مباشرة على شارع علي السالم"] },
      building: { en: ["Grand reception", "Shops and dining at street level"], ar: ["بهو استقبال فخم", "محلات ومطاعم على مستوى الشارع"] },
      services: { en: ["Staffed concierge lobby", "24/7 security and surveillance", "Dedicated tenant parking"], ar: ["كونسيرج في البهو", "أمن ومراقبة على مدار الساعة", "مواقف مخصصة للمستأجرين"] },
    },
    media: {
      hero: "al-jawhara-tower/exterior-aerial-sea",
    },
    coordinates: { lat: 29.3682, lng: 47.97014, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Al Jawhara Tower — Offices for rent in Al-Qibla, Kuwait City",
        description: "Administrative offices, retail and dining on Ali Al-Salem Street, Al-Qibla. Grand reception, concierge lobby, 24/7 security and dedicated tenant parking.",
      },
      ar: {
        title: "برج الجوهرة — مكاتب للإيجار في القبلة، مدينة الكويت",
        description: "مكاتب إدارية ومحلات ومطاعم على شارع علي السالم في القبلة. بهو استقبال فخم، كونسيرج، أمن ٢٤/٧ ومواقف مخصصة.",
      },
    },
  },
  {
    slug: "shaikha-tower",
    index: "02",
    name: { en: "Shaikha Tower", ar: "برج شيخة" },
    district: "qibla",
    address: { en: "Al-Qibla District, Kuwait City", ar: "منطقة القبلة، مدينة الكويت" },
    tagline: { en: "Twin façades frame an address for offices and retail in Al-Qibla.", ar: "واجهتان متقابلتان لمكاتب ومحلات في قلب القبلة." },
    lead: { en: "Shaikha Tower brings offices, shops and restaurants together at the centre of Al-Qibla. The offices are planned for multinational companies, financial institutions and advisory firms.", ar: "يجمع برج شيخة المكاتب والمحلات والمطاعم في وسط القبلة. ومكاتبه مهيأة للشركات متعددة الجنسيات والمؤسسات المالية وبيوت الاستشارات." },
    propertyType: {
      en: "Administrative offices, shops and restaurants",
      ar: "مكاتب إدارية ومحلات ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    spec: {
      location: { en: ["The heart of Al-Qibla"], ar: ["قلب منطقة القبلة"] },
      building: { en: ["Twin-tower design", "Prominent on the skyline"], ar: ["تصميم لبرجين توأم", "حضور بارز في أفق المدينة"] },
      services: { en: ["Reception", "Facility management"], ar: ["استقبال", "إدارة مرافق"] },
    },
    media: {
      hero: "shaikha-tower/exterior-twin-signage",
    },
    coordinates: { lat: 29.36954, lng: 47.97088, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Shaikha Tower — Offices in Al-Qibla, Kuwait City",
        description: "Twin-tower commercial address in Al-Qibla: administrative offices, shops and restaurants with reception and facility management.",
      },
      ar: {
        title: "برج شيخة — مكاتب في القبلة، مدينة الكويت",
        description: "عنوان تجاري ببرجين توأم في القبلة: مكاتب إدارية ومحلات ومطاعم مع استقبال وإدارة مرافق.",
      },
    },
  },
  {
    slug: "downtown-tower",
    index: "03",
    name: { en: "Downtown Tower", ar: "برج داون تاون" },
    district: "sharq",
    address: { en: "Sharq District, opposite Al Hamra Tower and Al Raya Tower", ar: "منطقة شرق، مقابل برج الحمراء وبرج الراية" },
    tagline: { en: "Offices opposite Al Hamra Tower, with valet and multi-storey parking.", ar: "مكاتب مقابل برج الحمراء، مع خدمة صف السيارات ومواقف متعددة الأدوار." },
    lead: { en: "Downtown Tower faces the Al Hamra and Al Raya towers. Its floors are laid out to use every square metre, in a contemporary style with high-end finishes.", ar: "يقابل برج داون تاون برجي الحمراء والراية. خُططت أدواره للاستفادة من كل متر مربع، بأسلوب معاصر وتشطيبات راقية." },
    propertyType: {
      en: "Administrative offices, shops and restaurants",
      ar: "مكاتب إدارية ومحلات ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    spec: {
      location: { en: ["Opposite Al Hamra Tower and Al Raya Tower"], ar: ["مقابل برج الحمراء وبرج الراية"] },
      building: { en: ["Efficient, contemporary floor layouts", "High-end finishes"], ar: ["مخططات طوابق معاصرة وفعّالة", "تشطيبات راقية"] },
      services: { en: ["Valet parking", "Multi-storey car park"], ar: ["خدمة صف السيارات", "مبنى مواقف متعدد الأدوار"] },
    },
    media: {
      hero: "downtown-tower/exterior-street",
    },
    coordinates: { lat: 29.37856, lng: 47.9907, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Downtown Tower — Offices for rent in Sharq, Kuwait City",
        description: "Offices, shops and restaurants in Sharq, opposite Al Hamra Tower. Premium finishes, valet parking and a multi-storey parking facility.",
      },
      ar: {
        title: "برج داون تاون — مكاتب للإيجار في شرق، مدينة الكويت",
        description: "مكاتب ومحلات ومطاعم في شرق مقابل برج الحمراء. تشطيبات راقية، خدمة صف السيارات ومواقف متعددة الأدوار.",
      },
    },
  },
  {
    slug: "pearl-tower-1",
    index: "04",
    name: { en: "Pearl Tower 1", ar: "برج اللؤلؤة ١" },
    district: "qibla",
    address: { en: "Al-Qibla, Block 11, Ali Al-Salem Street", ar: "القبلة، قطعة ١١، شارع علي السالم" },
    tagline: { en: "Quiet offices overlooking Ali Al-Salem Street, with fibre connections.", ar: "مكاتب هادئة تطل على شارع علي السالم وتخدمها شبكة ألياف ضوئية." },
    lead: { en: "Pearl Tower 1 looks out over Ali Al-Salem Street. Its offices are quiet, served by high-speed elevators and a fiber-optic network, above shops and restaurants.", ar: "يطل برج اللؤلؤة ١ على شارع علي السالم. مكاتبه هادئة، تخدمها مصاعد سريعة وشبكة ألياف ضوئية، وتعلو محلات ومطاعم." },
    propertyType: {
      en: "Administrative offices, shops and restaurants",
      ar: "مكاتب إدارية ومحلات ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    spec: {
      location: { en: ["Beside Pearl Tower 2"], ar: ["بجوار برج اللؤلؤة ٢"] },
      building: { en: ["Panoramic view of the main street", "Quiet working environment"], ar: ["إطلالة بانورامية على الشارع الرئيسي", "بيئة عمل هادئة"] },
      services: { en: ["High-speed elevators", "Fiber-optic network"], ar: ["مصاعد سريعة", "شبكة ألياف ضوئية"] },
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
        description: "Administrative offices, shops and restaurants in the Pearl twin-tower development. Panoramic views, high-speed elevators and fiber-optic connectivity.",
      },
      ar: {
        title: "برج اللؤلؤة ١ — مكاتب على شارع علي السالم، القبلة",
        description: "مكاتب إدارية ومحلات ومطاعم ضمن مشروع أبراج اللؤلؤة التوأم. إطلالات بانورامية ومصاعد سريعة وألياف ضوئية.",
      },
    },
  },
  {
    slug: "pearl-tower-2",
    index: "05",
    name: { en: "Pearl Tower 2", ar: "برج اللؤلؤة ٢" },
    district: "qibla",
    address: { en: "Al-Qibla, Block 11, Ali Al-Salem Street", ar: "القبلة، قطعة ١١، شارع علي السالم" },
    tagline: { en: "The second of the Pearl towers, with high-speed lifts and views of Ali Al-Salem Street.", ar: "ثاني برجي اللؤلؤة، بمصاعد سريعة وإطلالة على شارع علي السالم." },
    lead: { en: "Pearl Tower 2 stands beside Pearl Tower 1 and shares its address, its geometric design and its services. Offices, shops and restaurants can be leased in either tower.", ar: "يقف برج اللؤلؤة ٢ بجوار برج اللؤلؤة ١، ويشاركه العنوان والتصميم الهندسي والخدمات. ويمكن استئجار المكاتب والمحلات والمطاعم في أي من البرجين." },
    propertyType: {
      en: "Administrative offices, shops and restaurants",
      ar: "مكاتب إدارية ومحلات ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    spec: {
      location: { en: ["Beside Pearl Tower 1"], ar: ["بجوار برج اللؤلؤة ١"] },
      building: { en: ["Panoramic view of the main street", "Quiet working environment"], ar: ["إطلالة بانورامية على الشارع الرئيسي", "بيئة عمل هادئة"] },
      services: { en: ["High-speed elevators", "Fiber-optic network"], ar: ["مصاعد سريعة", "شبكة ألياف ضوئية"] },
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
        description: "The second tower of the Pearl twin development: offices, shops and restaurants with panoramic views and fiber-optic connectivity.",
      },
      ar: {
        title: "برج اللؤلؤة ٢ — مكاتب على شارع علي السالم، القبلة",
        description: "البرج الثاني في مشروع اللؤلؤة التوأم: مكاتب ومحلات ومطاعم بإطلالات بانورامية وألياف ضوئية.",
      },
    },
  },
  {
    slug: "silk-tower",
    index: "06",
    name: { en: "Silk Tower", ar: "برج الحرير" },
    district: "sharq",
    address: { en: "Sharq District, Jaber Al-Mubarak Street", ar: "منطقة شرق، شارع جابر المبارك" },
    tagline: { en: "Curved glass above showrooms near the banking district.", ar: "واجهة زجاجية منحنية تعلو المعارض بالقرب من حيّ المصارف." },
    lead: { en: "Glass curves fold across the front of Silk Tower, above Jaber Al-Mubarak Street. Investment banks, asset managers and sovereign financial institutions are its neighbours.", ar: "تنثني منحنيات الزجاج على واجهة برج الحرير فوق شارع جابر المبارك. ومن جيرانه بنوك الاستثمار ومديرو الأصول والمؤسسات المالية السيادية." },
    propertyType: {
      en: "Administrative offices, showrooms and shops",
      ar: "مكاتب إدارية ومعارض ومحلات",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "showroom", "retail"],
    spec: {
      location: { en: ["Beside the banking quarter", "Rapid transport links"], ar: ["بجوار حي المصارف", "وصلات نقل سريعة"] },
      building: { en: ["Curved-glass curtain walls", "Showrooms at street level"], ar: ["واجهات زجاجية منحنية", "معارض على مستوى الشارع"] },
      services: { en: ["Executive boardrooms", "Fully equipped shared meeting suites"], ar: ["قاعات اجتماعات تنفيذية", "أجنحة اجتماعات مشتركة مجهزة بالكامل"] },
    },
    media: {
      hero: "silk-tower/exterior-street-a",
    },
    coordinates: { lat: 29.38383, lng: 47.98867, precision: "street" },
    units: [],
    seo: {
      en: {
        title: "Silk Tower — Offices & showrooms in Sharq, Kuwait City",
        description: "Administrative offices, premium showrooms and retail on Jaber Al-Mubarak Street, Sharq. Curved-glass architecture, executive boardrooms and shared meeting suites.",
      },
      ar: {
        title: "برج الحرير — مكاتب ومعارض في شرق، مدينة الكويت",
        description: "مكاتب إدارية ومعارض ومحلات على شارع جابر المبارك في شرق. عمارة زجاجية منحنية وقاعات اجتماعات تنفيذية.",
      },
    },
  },
  {
    slug: "salwa-tower",
    index: "07",
    name: { en: "Salwa Tower", ar: "برج سلوى" },
    district: "qibla",
    address: { en: "Al-Qibla, Abdulaziz Hamad Al-Saqr Street", ar: "القبلة، شارع عبدالعزيز حمد الصقر" },
    tagline: { en: "Panoramic views and offices that can be partitioned for your team.", ar: "إطلالات بانورامية ومكاتب يمكن تقسيمها بما يلائم احتياجات فريقك." },
    lead: { en: "Salwa Tower is easily reached from the highways and main roads. Its office floors can be partitioned to each tenant's needs, above showrooms and shops.", ar: "يسهل الوصول إلى برج سلوى من الطرق السريعة والرئيسية. ويمكن تقسيم مساحاته المكتبية وفق حاجة كل مستأجر، فوق معارض ومحلات." },
    propertyType: {
      en: "Administrative offices, showrooms and shops",
      ar: "مكاتب إدارية ومعارض ومحلات",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "showroom", "retail"],
    spec: {
      location: { en: ["Easy access from highways and main roads"], ar: ["وصول سهل من الطرق السريعة والرئيسية"] },
      building: { en: ["Panoramic views", "Offices partitioned to need", "Grand reception lobby"], ar: ["إطلالات بانورامية", "مكاتب قابلة للتقسيم", "بهو استقبال فخم"] },
      services: { en: ["Automated building management", "Energy-efficient climate control"], ar: ["نظام آلي لإدارة المبنى", "تكييف موفّر للطاقة"] },
    },
    media: {
      hero: "salwa-tower/exterior-street-palms",
    },
    coordinates: { lat: 29.36754, lng: 47.97651, precision: "building" },
    units: [],
    seo: {
      en: {
        title: "Salwa Tower — Flexible offices & showrooms in Al-Qibla, Kuwait",
        description: "Administrative offices, showrooms and retail on Abdulaziz Hamad Al-Saqr Street. Panoramic views, partitionable layouts and smart building systems.",
      },
      ar: {
        title: "برج سلوى — مكاتب مرنة ومعارض في القبلة، الكويت",
        description: "مكاتب إدارية ومعارض ومحلات على شارع عبدالعزيز حمد الصقر. إطلالات بانورامية ومساحات قابلة للتقسيم وأنظمة مبنى ذكية.",
      },
    },
  },
];

export const bySlug = (slug?: string) => properties.find((p) => p.slug === slug);
