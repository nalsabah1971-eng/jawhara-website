import type { Property } from "./types";

/**
 * THE single source of truth for the portfolio.
 * Facts are taken from the official company profile; nothing here is invented
 * (no floor counts, heights, rents, tenants or occupancy). Arabic copy is a
 * professional draft intended for final client review — edit it here only.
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
    tagline: {
      en: "A landmark presence on Ali Al-Salem Street.",
      ar: "حضورٌ بارز على شارع علي السالم.",
    },
    description: {
      en: [
        "The flagship of the portfolio and the company's own headquarters. Al Jawhara Tower fronts directly onto Ali Al-Salem Street, one of Kuwait City's primary commercial thoroughfares, giving its occupiers immediate recognition and swift client access.",
        "Its floors are configured for regional headquarters and financial consultancies, above ground-floor retail and flagship hospitality.",
      ],
      ar: [
        "درّة المحفظة ومقر الشركة الرئيسي. يطل برج الجوهرة مباشرة على شارع علي السالم، أحد أهم الشوارع التجارية في مدينة الكويت، ليمنح شاغليه حضوراً فورياً وسهولة وصول لعملائهم.",
        "طوابقه مهيأة للمقار الإقليمية ومكاتب الاستشارات المالية، تعلو محلات تجارية ومرافق ضيافة في الطابق الأرضي.",
      ],
    },
    propertyType: {
      en: "Luxury administrative offices, commercial retail & dining",
      ar: "مكاتب إدارية فاخرة، محلات تجارية ومطاعم",
    },
    propertyTypeNote: {
      en: "Configured for regional headquarters, financial consultancies and flagship ground-floor hospitality.",
      ar: "مهيأ للمقار الإقليمية ومكاتب الاستشارات المالية ومرافق الضيافة في الطابق الأرضي.",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    amenities: {
      en: ["Grand reception", "Staffed concierge lobby", "24/7 security", "Around-the-clock surveillance", "Dedicated tenant parking"],
      ar: ["بهو استقبال فخم", "كونسيرج على مدار الدوام", "أمن ٢٤/٧", "مراقبة على مدار الساعة", "مواقف مخصصة للمستأجرين"],
    },
    features: [
      {
        title: { en: "Direct street frontage", ar: "واجهة مباشرة على الشارع" },
        body: {
          en: "Frontage onto Kuwait City's primary commercial thoroughfare: immediate recognition, swift client access.",
          ar: "واجهة على الشريان التجاري الرئيسي لمدينة الكويت: حضور فوري ووصول سريع للعملاء.",
        },
      },
      {
        title: { en: "The company's address", ar: "عنوان الشركة" },
        body: {
          en: "Jawhara Al-Shuwaikh's own headquarters and leasing office are here.",
          ar: "هنا المقر الرئيسي لجوهرة الشويخ ومكتب التأجير.",
        },
      },
    ],
    media: {
      hero: "al-jawhara-tower/exterior-aerial-sea",
      gallery: ["al-jawhara-tower/ig-lattice-sea", "pearl-towers/ig-beside-al-jawhara", "al-jawhara-tower/ig-retail-unit", "al-jawhara-tower/poster-profile-cover"],
      videos: ["al-jawhara-tower"],
    },
    layout: "triptych",
    coordinates: { lat: 29.3712, lng: 47.976, precision: "district" },
    units: [],
    seo: {
      en: {
        title: "Al Jawhara Tower — Offices for rent in Al-Qibla, Kuwait City",
        description: "Luxury administrative offices, retail and dining on Ali Al-Salem Street, Al-Qibla. Grand reception, concierge lobby, 24/7 security and dedicated tenant parking.",
      },
      ar: {
        title: "برج الجوهرة — مكاتب للإيجار في القبلة، مدينة الكويت",
        description: "مكاتب إدارية فاخرة ومحلات ومطاعم على شارع علي السالم في القبلة. بهو استقبال فخم، كونسيرج، أمن ٢٤/٧ ومواقف مخصصة.",
      },
    },
  },
  {
    slug: "shaikha-tower",
    index: "02",
    name: { en: "Shaikha Tower", ar: "برج شيخة" },
    district: "qibla",
    address: { en: "Al-Qibla District, Kuwait City", ar: "منطقة القبلة، مدينة الكويت" },
    tagline: {
      en: "Twin-tower architecture in the heart of Al-Qibla.",
      ar: "عمارة البرجين التوأم في قلب القبلة.",
    },
    description: {
      en: [
        "One of the most distinguished commercial towers in the district, Shaikha Tower pairs an elegant twin-tower design with a corporate environment engineered for multinational corporations, financial institutions and advisory firms.",
        "A sophisticated reception and facility-management service support the building day to day, while its skyline presence gives occupiers exceptional brand visibility.",
      ],
      ar: [
        "من أبرز الأبراج التجارية في المنطقة. يجمع برج شيخة بين تصميم أنيق لبرجين توأم وبيئة عمل مؤسسية مهيأة للشركات متعددة الجنسيات والمؤسسات المالية وبيوت الاستشارات.",
        "استقبال راقٍ وخدمات إدارة مرافق تدعم المبنى يومياً، وحضور في أفق المدينة يمنح شاغليه ظهوراً استثنائياً لعلاماتهم.",
      ],
    },
    propertyType: {
      en: "Luxury administrative offices, commercial shops & restaurants",
      ar: "مكاتب إدارية فاخرة، محلات تجارية ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    amenities: {
      en: ["Heart-of-Al-Qibla location", "Elegant twin-tower design", "Sophisticated reception", "Facility management services"],
      ar: ["موقع في قلب القبلة", "تصميم أنيق لبرجين توأم", "استقبال راقٍ", "خدمات إدارة المرافق"],
    },
    features: [
      {
        title: { en: "Corporate environment", ar: "بيئة مؤسسية" },
        body: {
          en: "Engineered specifically for multinational corporations, financial institutions and advisory firms.",
          ar: "مصممة خصيصاً للشركات متعددة الجنسيات والمؤسسات المالية وبيوت الاستشارات.",
        },
      },
      {
        title: { en: "Prominent skyline presence", ar: "حضور بارز في الأفق" },
        body: {
          en: "One of the most distinguished commercial towers in the region, offering supreme brand visibility.",
          ar: "أحد أبرز الأبراج التجارية في المنطقة، بظهور استثنائي للعلامات التجارية.",
        },
      },
    ],
    media: {
      hero: "shaikha-tower/exterior-twin-signage",
      gallery: ["shaikha-tower/ig-crown", "shaikha-tower/ig-aerial", "shaikha-tower/exterior-aerial-coast", "shaikha-tower/ig-facade-up", "shaikha-tower/ig-retail-unit", "shaikha-tower/collage-crown-signage"],
      videos: ["shaikha-tower"],
    },
    layout: "diptych",
    coordinates: { lat: 29.3735, lng: 47.9705, precision: "district" },
    units: [],
    seo: {
      en: {
        title: "Shaikha Tower — Luxury offices in Al-Qibla, Kuwait City",
        description: "Twin-tower commercial address in Al-Qibla: luxury administrative offices, shops and restaurants with sophisticated reception and facility management.",
      },
      ar: {
        title: "برج شيخة — مكاتب فاخرة في القبلة، مدينة الكويت",
        description: "عنوان تجاري ببرجين توأم في القبلة: مكاتب إدارية فاخرة ومحلات ومطاعم مع استقبال راقٍ وإدارة مرافق.",
      },
    },
  },
  {
    slug: "downtown-tower",
    index: "03",
    name: { en: "Downtown Tower", ar: "برج داون تاون" },
    district: "sharq",
    address: { en: "Sharq District, opposite Al Hamra Tower and Al Raya Tower", ar: "منطقة شرق، مقابل برج الحمراء وبرج الراية" },
    tagline: {
      en: "Opposite Al Hamra, at the centre of Sharq's business hub.",
      ar: "مقابل برج الحمراء، في مركز أعمال شرق.",
    },
    description: {
      en: [
        "Downtown Tower holds a strategic position in Sharq, directly opposite the Al Hamra and Al Raya towers, in the district's finance and business hub.",
        "Smart floor layouts make the most of every square metre in a contemporary style, finished to a high standard and served by valet parking and a multi-storey parking facility.",
      ],
      ar: [
        "يحتل برج داون تاون موقعاً استراتيجياً في شرق، مقابل برجي الحمراء والراية مباشرة، في مركز المال والأعمال.",
        "مخططات طوابق ذكية تستثمر كل متر مربع بأسلوب معاصر، بتشطيبات راقية، وخدمة صف السيارات ومبنى مواقف متعدد الطوابق.",
      ],
    },
    propertyType: {
      en: "Luxury administrative offices, commercial shops & restaurants",
      ar: "مكاتب إدارية فاخرة، محلات تجارية ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    amenities: {
      en: ["Opposite Al Hamra Tower", "High-end finishes", "Valet parking", "Multi-storey parking facility", "Efficient contemporary floor layouts"],
      ar: ["مقابل برج الحمراء", "تشطيبات راقية", "خدمة صف السيارات", "مبنى مواقف متعدد الطوابق", "مخططات طوابق معاصرة وفعّالة"],
    },
    features: [
      {
        title: { en: "Finance & business hub", ar: "مركز المال والأعمال" },
        body: {
          en: "Smart floor layouts ensuring maximum spatial utility in a contemporary style.",
          ar: "مخططات طوابق ذكية تضمن أقصى استفادة من المساحة بأسلوب معاصر.",
        },
      },
    ],
    media: {
      hero: "downtown-tower/exterior-street",
      gallery: ["downtown-tower/ig-aerial", "downtown-tower/ig-rooftop", "downtown-tower/exterior-terrace-signage", "downtown-tower/ig-entrance", "downtown-tower/collage-terrace-signage"],
      videos: ["downtown-tower"],
    },
    layout: "diptych",
    coordinates: { lat: 29.3786, lng: 47.9921, precision: "district" },
    units: [],
    seo: {
      en: {
        title: "Downtown Tower — Offices for rent in Sharq, Kuwait City",
        description: "Luxury offices, shops and restaurants in Sharq, opposite Al Hamra Tower. Premium finishes, valet parking and a multi-storey parking facility.",
      },
      ar: {
        title: "برج داون تاون — مكاتب للإيجار في شرق، مدينة الكويت",
        description: "مكاتب فاخرة ومحلات ومطاعم في شرق مقابل برج الحمراء. تشطيبات راقية، خدمة صف السيارات ومواقف متعددة الطوابق.",
      },
    },
  },
  {
    slug: "pearl-tower-1",
    index: "04",
    name: { en: "Pearl Tower 1", ar: "برج اللؤلؤة ١" },
    district: "qibla",
    address: { en: "Al-Qibla, Block 11, Ali Al-Salem Street", ar: "القبلة، قطعة ١١، شارع علي السالم" },
    tagline: {
      en: "The first of two adjacent towers on Ali Al-Salem Street.",
      ar: "أول برجين متجاورين على شارع علي السالم.",
    },
    description: {
      en: [
        "Pearl Tower 1 is one half of an architectural twin landmark: two adjacent high-rise towers of geometric design on vibrant Ali Al-Salem Street.",
        "Offices enjoy a distinctive panoramic view of the main street, with high-speed elevators, a fiber-optic network and a quiet, professional working environment.",
      ],
      ar: [
        "برج اللؤلؤة ١ هو أحد شطري معلم معماري توأم: برجان شاهقان متجاوران بتصميم هندسي على شارع علي السالم النابض بالحياة.",
        "تتمتع المكاتب بإطلالة بانورامية مميزة على الشارع الرئيسي، مع مصاعد سريعة وشبكة ألياف ضوئية وبيئة عمل هادئة ومهنية.",
      ],
    },
    propertyType: {
      en: "Luxury administrative offices, commercial shops & restaurants",
      ar: "مكاتب إدارية فاخرة، محلات تجارية ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    amenities: {
      en: ["Panoramic view of the main street", "High-speed elevators", "Fiber-optic network", "Quiet work environment"],
      ar: ["إطلالة بانورامية على الشارع الرئيسي", "مصاعد سريعة", "شبكة ألياف ضوئية", "بيئة عمل هادئة"],
    },
    features: [
      {
        title: { en: "Architectural twin landmark", ar: "معلم معماري توأم" },
        body: {
          en: "Two adjacent high-rise towers featuring geometric design on vibrant Ali Al-Salem Street.",
          ar: "برجان شاهقان متجاوران بتصميم هندسي على شارع علي السالم.",
        },
      },
    ],
    media: {
      hero: "pearl-towers/exterior-street",
      gallery: ["pearl-towers/ig-lobby", "pearl-towers/ig-office-interior", "pearl-towers/ig-boardroom", "pearl-towers/interior-reception", "pearl-towers/ig-lobby-wide", "pearl-towers/ig-office", "pearl-towers/collage-aerial-signage"],
      videos: ["pearl-tower-1"],
    },
    layout: "mosaic",
    coordinates: { lat: 29.3686, lng: 47.9722, precision: "district" },
    twin: "pearl-tower-2",
    units: [],
    seo: {
      en: {
        title: "Pearl Tower 1 — Offices on Ali Al-Salem Street, Al-Qibla",
        description: "Luxury administrative offices, shops and restaurants in the Pearl twin-tower development. Panoramic views, high-speed elevators and fiber-optic connectivity.",
      },
      ar: {
        title: "برج اللؤلؤة ١ — مكاتب على شارع علي السالم، القبلة",
        description: "مكاتب إدارية فاخرة ومحلات ومطاعم ضمن مشروع أبراج اللؤلؤة التوأم. إطلالات بانورامية ومصاعد سريعة وألياف ضوئية.",
      },
    },
  },
  {
    slug: "pearl-tower-2",
    index: "05",
    name: { en: "Pearl Tower 2", ar: "برج اللؤلؤة ٢" },
    district: "qibla",
    address: { en: "Al-Qibla, Block 11, Ali Al-Salem Street", ar: "القبلة، قطعة ١١، شارع علي السالم" },
    tagline: {
      en: "The second tower of the Pearl twin development.",
      ar: "البرج الثاني في مشروع اللؤلؤة التوأم.",
    },
    description: {
      en: [
        "Pearl Tower 2 completes the Pearl development: two adjacent high-rise towers of geometric design that share one address on Ali Al-Salem Street.",
        "It offers the same standard as its twin: panoramic views of the main street, high-speed elevators, a fiber-optic network and a quiet working environment.",
      ],
      ar: [
        "يكتمل مشروع اللؤلؤة ببرج اللؤلؤة ٢: برجان شاهقان متجاوران بتصميم هندسي يتشاركان عنواناً واحداً على شارع علي السالم.",
        "يقدم المستوى نفسه لتوأمه: إطلالات بانورامية على الشارع الرئيسي، مصاعد سريعة، شبكة ألياف ضوئية وبيئة عمل هادئة.",
      ],
    },
    propertyType: {
      en: "Luxury administrative offices, commercial shops & restaurants",
      ar: "مكاتب إدارية فاخرة، محلات تجارية ومطاعم",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "retail", "dining"],
    amenities: {
      en: ["Panoramic view of the main street", "High-speed elevators", "Fiber-optic network", "Quiet work environment"],
      ar: ["إطلالة بانورامية على الشارع الرئيسي", "مصاعد سريعة", "شبكة ألياف ضوئية", "بيئة عمل هادئة"],
    },
    features: [
      {
        title: { en: "Architectural twin landmark", ar: "معلم معماري توأم" },
        body: {
          en: "Two adjacent high-rise towers featuring geometric design on vibrant Ali Al-Salem Street.",
          ar: "برجان شاهقان متجاوران بتصميم هندسي على شارع علي السالم.",
        },
      },
    ],
    media: {
      hero: "pearl-towers/ig-pearls-coast",
      gallery: ["pearl-towers/exterior-twin-facade", "pearl-towers/ig-twin-podium", "pearl-towers/ig-twin-aerial", "pearl-towers/ig-pearls-sea", "pearl-towers/exterior-aerial"],
      videos: ["pearl-tower-2"],
    },
    layout: "diptych",
    coordinates: { lat: 29.3686, lng: 47.9752, precision: "district" },
    twin: "pearl-tower-1",
    units: [],
    seo: {
      en: {
        title: "Pearl Tower 2 — Offices on Ali Al-Salem Street, Al-Qibla",
        description: "The second tower of the Pearl twin development: luxury offices, shops and restaurants with panoramic views and fiber-optic connectivity.",
      },
      ar: {
        title: "برج اللؤلؤة ٢ — مكاتب على شارع علي السالم، القبلة",
        description: "البرج الثاني في مشروع اللؤلؤة التوأم: مكاتب فاخرة ومحلات ومطاعم بإطلالات بانورامية وألياف ضوئية.",
      },
    },
  },
  {
    slug: "silk-tower",
    index: "06",
    name: { en: "Silk Tower", ar: "برج الحرير" },
    district: "sharq",
    address: { en: "Sharq District, Jaber Al-Mubarak Street", ar: "منطقة شرق، شارع جابر المبارك" },
    tagline: {
      en: "Sculpted geometric contours beside the banking quarter.",
      ar: "خطوط هندسية منحوتة بجوار حي المصارف.",
    },
    description: {
      en: [
        "Silk Tower is recognised by its signature: geometric, curved-glass curtain walls that step and fold as the building rises above Jaber Al-Mubarak Street.",
        "Positioned adjacent to regional investment banks, asset managers and sovereign financial institutions, it is curated for prestige brands, private-equity practices and high-visibility ground-floor showrooms.",
      ],
      ar: [
        "يُعرف برج الحرير ببصمته: واجهات زجاجية منحنية بخطوط هندسية تتدرج وتنثني مع ارتفاع المبنى فوق شارع جابر المبارك.",
        "بجوار بنوك الاستثمار الإقليمية ومديري الأصول والمؤسسات المالية السيادية، وهو مهيأ للعلامات المرموقة ومكاتب الملكية الخاصة ومعارض الطابق الأرضي عالية الظهور.",
      ],
    },
    propertyType: {
      en: "Administrative offices, premium showrooms & retail",
      ar: "مكاتب إدارية، معارض فاخرة ومحلات تجارية",
    },
    propertyTypeNote: {
      en: "Curated for prestige brands, private equity practices and high-visibility ground-floor showrooms.",
      ar: "مهيأ للعلامات المرموقة ومكاتب الملكية الخاصة ومعارض الطابق الأرضي عالية الظهور.",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "showroom", "retail"],
    amenities: {
      en: ["Curved-glass curtain walls", "Executive boardrooms", "Fully outfitted shared meeting suites", "Rapid transport links", "Adjacent to the financial quarter"],
      ar: ["واجهات زجاجية منحنية", "قاعات اجتماعات تنفيذية", "أجنحة اجتماعات مشتركة مجهزة بالكامل", "وصلات نقل سريعة", "بجوار الحي المالي"],
    },
    features: [
      {
        title: { en: "Signature glass curves", ar: "منحنيات زجاجية مميزة" },
        body: {
          en: "Unique geometric curved-glass curtain walls give the tower its identity on the street.",
          ar: "واجهات زجاجية منحنية بهندسة فريدة تمنح البرج هويته في الشارع.",
        },
      },
      {
        title: { en: "Beside the banking quarter", ar: "بجوار حي المصارف" },
        body: {
          en: "Adjacent to regional investment banks, asset managers and sovereign financial institutions.",
          ar: "بجوار بنوك الاستثمار الإقليمية ومديري الأصول والمؤسسات المالية السيادية.",
        },
      },
    ],
    media: {
      hero: "silk-tower/exterior-street-a",
      gallery: ["silk-tower/exterior-street-b", "silk-tower/collage-crown-signage"],
      videos: [], // no footage retrieved yet
    },
    layout: "slits",
    coordinates: { lat: 29.3815, lng: 47.9885, precision: "district" },
    units: [],
    seo: {
      en: {
        title: "Silk Tower — Offices & showrooms in Sharq, Kuwait City",
        description: "Administrative offices, premium showrooms and retail on Jaber Al-Mubarak Street, Sharq. Curved-glass architecture, executive boardrooms and shared meeting suites.",
      },
      ar: {
        title: "برج الحرير — مكاتب ومعارض في شرق، مدينة الكويت",
        description: "مكاتب إدارية ومعارض فاخرة ومحلات على شارع جابر المبارك في شرق. عمارة زجاجية منحنية وقاعات اجتماعات تنفيذية.",
      },
    },
  },
  {
    slug: "salwa-tower",
    index: "07",
    name: { en: "Salwa Tower", ar: "برج سلوى" },
    district: "qibla",
    address: { en: "Al-Qibla, Abdulaziz Hamad Al-Saqr Street", ar: "القبلة، شارع عبدالعزيز حمد الصقر" },
    tagline: {
      en: "Panoramic views and offices partitioned to the tenant's needs.",
      ar: "إطلالات بانورامية ومكاتب تُقسَّم حسب حاجة المستأجر.",
    },
    description: {
      en: [
        "Salwa Tower offers easy access from highways and main roads, panoramic views and office space that can be partitioned according to each tenant's requirements.",
        "The building is integrated with energy-efficient climate control and modern automated building management, and is entered through a grand reception lobby designed to welcome corporate clients in style.",
      ],
      ar: [
        "يوفر برج سلوى وصولاً سهلاً من الطرق السريعة والرئيسية، وإطلالات بانورامية، ومساحات مكتبية قابلة للتقسيم وفق احتياجات كل مستأجر.",
        "المبنى مزوّد بتكييف موفّر للطاقة ونظام حديث لإدارة المبنى آلياً، ويستقبل زواره ببهو استقبال فخم يليق بعملاء الشركات.",
      ],
    },
    propertyType: {
      en: "Administrative offices, showrooms & retail shops",
      ar: "مكاتب إدارية، معارض ومحلات تجارية",
    },
    spaceTypes: ["office", "full-floor", "headquarters", "showroom", "retail"],
    amenities: {
      en: ["Easy access from highways and main roads", "Panoramic views", "Flexible, partitionable office layouts", "Automated building-management system", "Energy-efficient climate control", "Grand reception lobby"],
      ar: ["وصول سهل من الطرق السريعة والرئيسية", "إطلالات بانورامية", "مساحات مكتبية مرنة قابلة للتقسيم", "نظام آلي لإدارة المبنى", "تكييف موفّر للطاقة", "بهو استقبال فخم"],
    },
    features: [
      {
        title: { en: "Next-generation smart systems", ar: "أنظمة ذكية حديثة" },
        body: {
          en: "Integrated with energy-efficient climate control and modern automated building management.",
          ar: "مزوّد بتكييف موفّر للطاقة ونظام حديث لإدارة المبنى آلياً.",
        },
      },
      {
        title: { en: "Grand reception lobby", ar: "بهو استقبال فخم" },
        body: {
          en: "An entrance designed to welcome high-profile corporate clients in style.",
          ar: "مدخل مصمم لاستقبال كبار عملاء الشركات بأناقة.",
        },
      },
    ],
    media: {
      hero: "salwa-tower/exterior-street-palms",
      gallery: ["salwa-tower/ig-aerial-stadium", "salwa-tower/ig-lobby", "salwa-tower/ig-liberation", "salwa-tower/ig-lift-lobby", "salwa-tower/ig-aerial-signage", "salwa-tower/exterior-dusk", "salwa-tower/ig-retail-unit", "salwa-tower/ig-podium"],
      videos: ["salwa-tower"],
    },
    layout: "slits",
    coordinates: { lat: 29.366, lng: 47.969, precision: "district" },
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
