import type { Lang } from "@data/types";
import { joined } from "@shared/text";
/** Arabic text uses Arabic figures throughout. */
const ind = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

const en = {
  nav: { explore: "3D tower", towers: "Towers", map: "Map", leasing: "Find space", gallery: "Gallery", company: "Company", contact: "Contact", menu: "Menu", close: "Close", lang: "العربية", skip: "Skip to content", home: "Jawhara Al-Shuwaikh, home", list: "Shortlist" },
  home: {
    h1: ["Kuwait City,", "floor by floor"], lead: "Seven commercial towers in Al-Qibla and Sharq, leased by the company that developed them.",
    enter: "Step into the tower", find: "Find space", scroll: "Scroll", threeD: "Show in 3D",
    openH: "Go in. Pick a floor.", openP: "Al Jawhara Tower comes apart level by level. Open one, walk around its rooms, and ask about it.", openCta: "Open the 3D tower",
    cityH: "Seven names on one skyline", cityP: "Five towers in Al-Qibla, two in Sharq.", cityCta: "Open the map",
    skyH: "The seven", skyP: "Choose a tower.", all: "All towers",
    inH: "Inside", inP: "Photographs taken in the towers.", inCta: "See the gallery",
    findH: "What are you looking for?", findP: "Say what you need. The leasing team answers with what is available.",
    coH: "A Kuwaiti company", coCta: "About the company",
    endH: "The lights are on.", endP: "Ask about a floor, or come and see one.",
  },
  ex: {
    title: "Al Jawhara Tower in 3D", pick: "Choose a floor", pickP: "Point at the tower, or use the scale.", level: (n: string) => `Level ${n}`, levels: "Floors of the model", floorLabel: "Model floor", illus: "Illustrative model", real: "Model from the building's drawings", illusMore: "What is real here?",
    back: "Back to the building", up: "Floor above", down: "Floor below", apart: "Separate the floors", together: "Close the building", left: "Turn left", right: "Turn right", zin: "Closer", zout: "Further", reset: "Reset the view", light: "Time of day",
    suites: "Example layout: choose a space", units: "Choose a space", tower: "Tower", use: "Use", area: "Floor area", areaV: "Confirmed by the leasing team", avail: "Availability", availV: "On request", services: "In the building", sample: "Example rooms and furniture. The real layout differs by floor.",
    ask: "Ask on WhatsApp", view: "Request a viewing", towerPage: "About the tower", drag: "Drag to turn, pinch to zoom", loading: "Building the model", slow3d: "3D may run slowly here.", no3d: "The 3D model needs a newer browser or graphics chip. You can still choose a floor and a space on the plan.", try3d: "Try the 3D model anyway", planLabel: "Example floor plan",
    msg: (tower: string, level: string, suite: string) => `Hello, I was looking at ${tower} on your website, around level ${level} of the 3D model${suite ? `, a space like the "${suite}"` : ""}. Which floors and areas are available, and at what rent?`,
    msgView: (tower: string, level: string, suite: string) => `Hello, I would like to view office space in ${tower}, around level ${level} of the 3D model on your website${suite ? `, similar to the "${suite}"` : ""}. When could I visit?`,
  },
  towers: { h1: "Seven towers", lead: "All of them have offices above shops, showrooms or restaurants.", all: "All", photo: "photographs", add: "Add to shortlist", added: "On your shortlist", compare: "Compare", see: "See the tower" },
  tower: { ask: "Ask about this tower", call: "Call", open3d: "Open it in 3D", open3dP: "Take the building apart, open a floor and look around the rooms.", facts: "The building", where: "Location", building: "Building", services: "Services", type: "Use", spaces: "Space to lease", address: "Address", map: "See it on the map", dir: "Directions", shots: "Photographs", next: "Next tower", rent: "Areas, rents and vacancies", rentP: "The leasing team confirms these for each floor.", approx: "Position on the street is approximate.", msg: (t: string) => `Hello, I would like to ask about ${t}. What is available, and at what rent?` },
  map: { h1: "Where the towers are", lead: "Choose a tower to fly to it.", approx: "Street known, exact position approximate", exact: "Position from the building's footprint", back: "All seven", page: "About the tower", dir: "Directions", credit: "Buildings: OpenStreetMap and Overture Maps contributors. The surrounding city is simplified and its building colours are illustrative; Al Hamra Tower and the Liberation Tower are shown as plain uprights.", no3d: "Drawn as a flat map on this device." },
  gallery: { h1: "Photographs", lead: "The towers outside and in.", all: "Everything", out: "Outside", in: "Inside", any: "Every tower", open: "Enlarge", prev: "Previous", next: "Next", close: "Close" },
  leasing: {
    h1: "Find your space", lead: "Six questions. Answer the ones you can.", district: "District", type: "Kind of space", area: "Area needed", budget: "Monthly budget", parking: "Parking", move: "Move-in", any: "Any", anywhere: "Either district", anyType: "Any kind", m2: "m²", kwd: "KWD", parkOn: "Building with parking", month: "Month",
    found: (n: number) => (n === 1 ? "1 tower fits" : `${n} towers fit`), basis: "Matched on district, kind of space and parking. Area, budget and date go to the leasing team, who confirm what is free.", none: "No tower fits that combination.", clear: "Start again",
    fits: "Has", toConfirm: "To confirm", parkYes: "Parking", parkNo: "Parking: ask", units: "On record as available", send: "Send this brief on WhatsApp", sendList: "Ask about the shortlist", orForm: "Or write it as an enquiry",
  },
  list: { h1: "Your shortlist", lead: "Side by side, from the company's own profile.", empty: "Nothing here yet. Add a tower and it will wait for you here until you close this tab.", browse: "See the towers", remove: "Remove", ask: "Ask about these on WhatsApp", row: { district: "District", address: "Address", use: "Use", spaces: "Space to lease", location: "Location", building: "Building", services: "Services", parking: "Parking", area: "Areas and rents" }, ask1: "Ask the leasing team", tray: (n: number) => (n === 1 ? "1 tower" : `${n} towers`) },
  brief: { intro: "Hello, I am looking for commercial space in Kuwait City.", towers: "Towers", space: "Space", district: "District", area: "Area", budget: "Budget per month", parking: "Parking", need: "needed", move: "Move-in", end: "What is available?" },
  contact: { h1: "Talk to the leasing team", lead: "WhatsApp is the quickest way.", form: "Write an enquiry", office: "Office", mobile: "Mobile and WhatsApp", email: "Email", hq: "Headquarters", dir: "Directions" },
  company: { heritage: "What the company does", hq: "Headquarters", hqP: "Al Jawhara Tower, Ali Al-Salem Street, Al-Qibla.", seven: "The seven addresses" },
  keep: ["On your device", "The space, district, area, budget, date and towers you choose are kept in your browser until you close the tab, so that you do not have to choose them again. If you arrive from an advertisement, its campaign code is kept in the same way."],
  wa: "WhatsApp", call: "Call", dock: "Contact",
};
type Words = typeof en;
const ar: Words = {
  nav: { explore: "البرج ثلاثي الأبعاد", towers: "الأبراج", map: "الخريطة", leasing: "ابحث عن مساحة", gallery: "الصور", company: "الشركة", contact: "اتصل بنا", menu: "القائمة", close: "إغلاق", lang: "English", skip: "انتقل إلى المحتوى", home: "جوهرة الشويخ، الرئيسية", list: "قائمتي" },
  home: {
    h1: ["مدينة الكويت", "دورًا بدور"], lead: "سبعة أبراج تجارية في القبلة وشرق، تؤجرها الشركة التي طوّرتها.",
    enter: "ادخل البرج", find: "ابحث عن مساحة", scroll: "مرّر للأسفل", threeD: "اعرضه بالأبعاد الثلاثة",
    openH: "ادخل واختر دورًا", openP: "ينفتح برج الجوهرة أمامك دورًا بعد دور. افتح أحدها وتجوّل بين غرفه ثم اسأل عنه.", openCta: "افتح البرج ثلاثي الأبعاد",
    cityH: "سبعة أسماء في أفق واحد", cityP: "خمسة أبراج في القبلة وبرجان في شرق.", cityCta: "افتح الخريطة",
    skyH: "الأبراج السبعة", skyP: "اختر برجًا.", all: "كل الأبراج",
    inH: "من الداخل", inP: "صور التُقطت داخل الأبراج.", inCta: "شاهد الصور",
    findH: "ما الذي تبحث عنه؟", findP: "اذكر ما تحتاج إليه، ويجيبك فريق التأجير بما هو متاح.",
    coH: "شركة كويتية", coCta: "عن الشركة",
    endH: "الأنوار مضاءة", endP: "اسأل عن دور، أو تفضل بزيارته.",
  },
  ex: {
    title: "برج الجوهرة بالأبعاد الثلاثة", pick: "اختر دورًا", pickP: "أشر إلى البرج أو استخدم المقياس.", level: (n) => `الدور ${n}`, levels: "أدوار النموذج", floorLabel: "دور في النموذج", illus: "نموذج توضيحي", real: "نموذج من مخططات المبنى", illusMore: "ما الحقيقي هنا؟",
    back: "العودة إلى المبنى", up: "الدور الأعلى", down: "الدور الأسفل", apart: "افصل الأدوار", together: "أغلق المبنى", left: "أدر يسارًا", right: "أدر يمينًا", zin: "اقترب", zout: "ابتعد", reset: "أعد المشهد", light: "وقت النهار",
    suites: "مخطط مثال: اختر مساحة", units: "اختر مساحة", tower: "البرج", use: "الاستخدام", area: "مساحة الدور", areaV: "يؤكدها فريق التأجير", avail: "المتاح", availV: "عند الطلب", services: "في المبنى", sample: "الغرف والأثاث هنا مثال، ويختلف التقسيم الفعلي من دور إلى آخر.",
    ask: "اسأل عبر واتساب", view: "اطلب معاينة", towerPage: "عن البرج", drag: "اسحب للتدوير وقرّب بإصبعين", loading: "نبني النموذج", slow3d: "قد يكون العرض بطيئًا هنا.", no3d: "يحتاج النموذج ثلاثي الأبعاد إلى متصفح أو معالج رسومي أحدث. ما زال بإمكانك اختيار دور ومساحة على المخطط.", try3d: "جرّب النموذج ثلاثي الأبعاد", planLabel: "مخطط دور للمثال",
    msg: (tower, level, suite) => `مرحبًا، كنت أتصفح ${tower} في موقعكم عند الدور ${level} تقريبًا من النموذج ثلاثي الأبعاد${suite ? `، ومساحة تشبه "${suite}"` : ""}. ما الأدوار والمساحات المتاحة وما قيمتها الإيجارية؟`,
    msgView: (tower, level, suite) => `مرحبًا، أرغب في معاينة مكاتب في ${tower} عند الدور ${level} تقريبًا من النموذج في موقعكم${suite ? `، شبيهة بـ"${suite}"` : ""}. متى يمكنني الزيارة؟`,
  },
  towers: { h1: "سبعة أبراج", lead: "في جميعها مكاتب فوق محلات أو معارض أو مطاعم.", all: "الكل", photo: "صور", add: "أضف إلى قائمتي", added: "في قائمتك", compare: "قارن", see: "شاهد البرج" },
  tower: { ask: "اسأل عن هذا البرج", call: "اتصل", open3d: "افتحه بالأبعاد الثلاثة", open3dP: "افصل أدوار المبنى وافتح أحدها وتجوّل بين غرفه.", facts: "المبنى", where: "الموقع", building: "المبنى", services: "الخدمات", type: "الاستخدام", spaces: "مساحات للإيجار", address: "العنوان", map: "شاهده على الخريطة", dir: "الاتجاهات", shots: "الصور", next: "البرج التالي", rent: "المساحات والإيجارات والشواغر", rentP: "يؤكدها فريق التأجير لكل دور.", approx: "الموضع على الشارع تقريبي.", msg: (t) => `مرحبًا، أود الاستفسار عن ${t}. ما المتاح وما القيمة الإيجارية؟` },
  map: { h1: "أين تقع الأبراج", lead: "اختر برجًا لتنتقل إليه.", approx: "الشارع معروف والموضع عليه تقريبي", exact: "الموضع من حدود المبنى نفسه", back: "الأبراج السبعة", page: "عن البرج", dir: "الاتجاهات", credit: "المباني من مساهمي OpenStreetMap وOverture Maps. المدينة المحيطة مبسطة وألوان مبانيها توضيحية، وبرج الحمراء وبرج التحرير مرسومان كعمودين بسيطين.", no3d: "تظهر خريطة مسطحة على هذا الجهاز." },
  gallery: { h1: "الصور", lead: "الأبراج من الخارج والداخل.", all: "الكل", out: "من الخارج", in: "من الداخل", any: "كل الأبراج", open: "تكبير", prev: "السابق", next: "التالي", close: "إغلاق" },
  leasing: {
    h1: "ابحث عن مساحتك", lead: "ستة أسئلة، أجب عما تستطيع منها.", district: "المنطقة", type: "نوع المساحة", area: "المساحة المطلوبة", budget: "الميزانية الشهرية", parking: "المواقف", move: "موعد الانتقال", any: "أي", anywhere: "أي من المنطقتين", anyType: "أي نوع", m2: "م²", kwd: "د.ك", parkOn: "مبنى فيه مواقف", month: "الشهر",
    found: (n) => (n === 1 ? "برج واحد مناسب" : n === 2 ? "برجان مناسبان" : `${ind(n)} أبراج مناسبة`), basis: "المطابقة حسب المنطقة ونوع المساحة والمواقف. أما المساحة والميزانية والموعد فتصل إلى فريق التأجير ليؤكد المتاح.", none: "لا يوجد برج يجمع هذه المواصفات.", clear: "ابدأ من جديد",
    fits: "فيه", toConfirm: "بانتظار التأكيد", parkYes: "مواقف", parkNo: "المواقف: اسأل", units: "مسجّل كمتاح", send: "أرسل الطلب عبر واتساب", sendList: "اسأل عن قائمتك", orForm: "أو اكتبه كاستفسار",
  },
  list: { h1: "قائمتك المختصرة", lead: "جنبًا إلى جنب، من الملف التعريفي للشركة.", empty: "لا شيء هنا بعد. أضف برجًا وسيبقى هنا حتى تغلق هذه الصفحة.", browse: "شاهد الأبراج", remove: "إزالة", ask: "اسأل عنها عبر واتساب", row: { district: "المنطقة", address: "العنوان", use: "الاستخدام", spaces: "مساحات للإيجار", location: "الموقع", building: "المبنى", services: "الخدمات", parking: "المواقف", area: "المساحات والإيجارات" }, ask1: "اسأل فريق التأجير", tray: (n) => (n === 1 ? "برج واحد" : n === 2 ? "برجان" : `${ind(n)} أبراج`) },
  brief: { intro: "مرحبًا، أبحث عن مساحة تجارية في مدينة الكويت.", towers: "الأبراج", space: "المساحة", district: "المنطقة", area: "المساحة بالمتر", budget: "الميزانية الشهرية", parking: "المواقف", need: "مطلوبة", move: "موعد الانتقال", end: "ما المتاح لديكم؟" },
  contact: { h1: "تحدث إلى فريق التأجير", lead: "واتساب أسرع طريق.", form: "اكتب استفسارًا", office: "المكتب", mobile: "الجوال وواتساب", email: "البريد الإلكتروني", hq: "المقر الرئيسي", dir: "الاتجاهات" },
  company: { heritage: "ما تقوم به الشركة", hq: "المقر الرئيسي", hqP: "برج الجوهرة، شارع علي السالم، القبلة.", seven: "العناوين السبعة" },
  keep: ["على جهازك", "نوع المساحة والمنطقة والمساحة والميزانية والموعد والأبراج التي تختارها تبقى في متصفحك حتى تغلق الصفحة، كي لا تختارها من جديد. وإذا وصلت من إعلان فيُحفظ رمز حملته بالطريقة نفسها."],
  wa: "واتساب", call: "اتصال", dock: "تواصل",
};
export const words: Record<Lang, Words> = { en: joined(en), ar };
