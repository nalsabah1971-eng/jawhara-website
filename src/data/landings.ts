import type { District, L10n, SpaceType } from "./types";
import type { Shot } from "./stages";

/**
 * Pages for people who arrive from a search or an advertisement with one thing in mind. Each opens with the finder already
 * filled in. Text only repeats what the property data says; none of them claims that a unit is available.
 */
export interface Landing {
  slug: string; need: { space?: SpaceType; district?: District };
  h1: L10n; lead: L10n; body: L10n<string[][]>; picture: Shot; seo: L10n<{ title: string; description: string }>;
}

export const landings: Landing[] = [
  {
    slug: "offices-for-rent-kuwait-city", need: { space: "office" },
    h1: { en: "Offices for rent in Kuwait City", ar: "مكاتب للإيجار في مدينة الكويت" },
    lead: { en: "Seven commercial towers in Al-Qibla and Sharq, leased directly by the company that developed them.", ar: "سبعة أبراج تجارية في القبلة وشرق، تؤجرها مباشرة الشركة التي طوّرتها." },
    body: {
      en: [["Two business districts", "Five towers stand in Al-Qibla, near government institutions and bank headquarters. Two are in Sharq: Downtown Tower opposite Al Hamra Tower, and Silk Tower on Jaber Al-Mubarak Street."], ["From a suite to a headquarters", "All seven towers have office floors. In Salwa Tower they can be partitioned to the tenant's needs."], ["How leasing works", "Tell the leasing team the district, area and budget. They confirm what is available, quote the rent and arrange the viewing."]],
      ar: [["منطقتان للأعمال", "خمسة أبراج في القبلة قرب المؤسسات الحكومية ومقار البنوك، وبرجان في شرق: داون تاون مقابل برج الحمراء، والحرير على شارع جابر المبارك."], ["من مكتب إلى مقر رئيسي", "في الأبراج السبعة أدوار مكتبية، ويمكن تقسيم مساحات برج سلوى حسب حاجة المستأجر."], ["كيف يتم التأجير", "أخبر فريق التأجير بالمنطقة والمساحة والميزانية، فيؤكد لك المتاح والقيمة الإيجارية ويرتب المعاينة."]],
    },
    picture: { id: "al-jawhara-tower/photo-avenue", focus: "50% 18%", m: "al-jawhara-tower/photo-corner", mf: "50% 25%" },
    seo: { en: { title: "Offices for rent in Kuwait City | Jawhara Al-Shuwaikh", description: "Office space for rent in seven commercial towers in Al-Qibla and Sharq, Kuwait City. Send your requirements on WhatsApp or call the leasing team directly." }, ar: { title: "مكاتب للإيجار في مدينة الكويت | جوهرة الشويخ", description: "مكاتب للإيجار في سبعة أبراج تجارية في القبلة وشرق بمدينة الكويت. أرسل طلبك عبر واتساب أو اتصل بفريق التأجير مباشرة." } },
  },
  {
    slug: "offices-for-rent-sharq", need: { space: "office", district: "sharq" },
    h1: { en: "Offices for rent in Sharq", ar: "مكاتب للإيجار في شرق" },
    lead: { en: "Downtown Tower faces Al Hamra Tower. Silk Tower stands beside the banking quarter, on Jaber Al-Mubarak Street.", ar: "داون تاون مقابل برج الحمراء، والحرير بجوار حي المصارف على شارع جابر المبارك." },
    body: {
      en: [["Downtown Tower", "Efficient, contemporary floor layouts with high-end finishes, valet parking and a multi-storey car park."], ["Silk Tower", "Curved glass above street-level showrooms, with executive boardrooms and fully equipped shared meeting suites."], ["Visiting", "The leasing team can show both towers in one visit."]],
      ar: [["برج داون تاون", "مخططات معاصرة وفعّالة وتشطيبات راقية، مع خدمة صف السيارات ومواقف متعددة الأدوار."], ["برج الحرير", "زجاج منحنٍ فوق معارض على مستوى الشارع، مع قاعات اجتماعات تنفيذية وأجنحة اجتماعات مشتركة مجهزة بالكامل."], ["المعاينة", "يمكن لفريق التأجير أن يعرض عليك البرجين في زيارة واحدة."]],
    },
    picture: { id: "downtown-tower/photo-front", focus: "50% 10%", m: "downtown-tower/photo-rooftop", mf: "50% 12%" },
    seo: { en: { title: "Offices for rent in Sharq, Kuwait City | Jawhara Al-Shuwaikh", description: "Office space for rent in Sharq: Downtown Tower opposite Al Hamra Tower, and Silk Tower on Jaber Al-Mubarak Street. Ask the leasing team what is available." }, ar: { title: "مكاتب للإيجار في شرق، مدينة الكويت | جوهرة الشويخ", description: "مكاتب للإيجار في شرق: برج داون تاون مقابل برج الحمراء، وبرج الحرير على شارع جابر المبارك. اسأل فريق التأجير عن المتاح." } },
  },
  {
    slug: "offices-for-rent-al-qibla", need: { space: "office", district: "qibla" },
    h1: { en: "Offices for rent in Al-Qibla", ar: "مكاتب للإيجار في القبلة" },
    lead: { en: "Five towers within the same district: Al Jawhara, Shaikha, Pearl 1, Pearl 2 and Salwa.", ar: "خمسة أبراج في منطقة واحدة: الجوهرة وشيخة واللؤلؤة ١ واللؤلؤة ٢ وسلوى." },
    body: {
      en: [["On Ali Al-Salem Street", "Al Jawhara Tower, Pearl Tower 1 and Pearl Tower 2 share the street. The Pearl towers have high-speed elevators and a fiber-optic network."], ["In the heart of the district", "Shaikha Tower is a twin-tower design with reception and facility management."], ["Close to the highways", "Salwa Tower is on Abdulaziz Hamad Al-Saqr Street. Its office floors can be partitioned to need."]],
      ar: [["على شارع علي السالم", "تتجاور أبراج الجوهرة واللؤلؤة ١ واللؤلؤة ٢ على الشارع نفسه. وفي برجي اللؤلؤة مصاعد سريعة وشبكة ألياف ضوئية."], ["في قلب المنطقة", "برج شيخة بتصميم لبرجين توأم، مع استقبال وإدارة مرافق."], ["قرب الطرق السريعة", "برج سلوى على شارع عبدالعزيز حمد الصقر، ويمكن تقسيم أدواره المكتبية حسب الحاجة."]],
    },
    picture: { id: "salwa-tower/photo-entrance", focus: "50% 40%", m: "salwa-tower/photo-palms", mf: "40% 50%" },
    seo: { en: { title: "Offices for rent in Al-Qibla (Qibla), Kuwait City | Jawhara Al-Shuwaikh", description: "Office space for rent in five towers in Al-Qibla: Al Jawhara, Shaikha, Pearl 1, Pearl 2 and Salwa. Contact the leasing team on WhatsApp or by phone." }, ar: { title: "مكاتب للإيجار في القبلة، مدينة الكويت | جوهرة الشويخ", description: "مكاتب للإيجار في خمسة أبراج في القبلة: الجوهرة وشيخة واللؤلؤة ١ و٢ وسلوى. تواصل مع فريق التأجير عبر واتساب أو الهاتف." } },
  },
  {
    slug: "commercial-space-for-rent-kuwait", need: {},
    h1: { en: "Commercial space for rent in Kuwait", ar: "مساحات تجارية للإيجار في الكويت" },
    lead: { en: "Shops, showrooms, restaurants and offices in seven towers in the centre of Kuwait City.", ar: "محلات ومعارض ومطاعم ومكاتب في سبعة أبراج وسط مدينة الكويت." },
    body: {
      en: [["Shops and restaurants", "Al Jawhara, Shaikha, Downtown and the two Pearl towers have shops and restaurants below their offices. Al Jawhara fronts directly onto Ali Al-Salem Street."], ["Showrooms", "Silk Tower in Sharq and Salwa Tower in Al-Qibla have showrooms and shops at the foot of the building."], ["Offices above", "A business can ask for a street-level unit and office space in the same tower."]],
      ar: [["محلات ومطاعم", "تحت مكاتب أبراج الجوهرة وشيخة وداون تاون وبرجي اللؤلؤة محلات ومطاعم. ولبرج الجوهرة واجهة مباشرة على شارع علي السالم."], ["معارض", "في برج الحرير بشرق وبرج سلوى بالقبلة معارض ومحلات أسفل المبنى."], ["مكاتب في الأعلى", "يمكنك أن تطلب محلاً على مستوى الشارع ومكتباً في البرج نفسه."]],
    },
    picture: { id: "al-jawhara-tower/photo-street", focus: "50% 55%", m: "al-jawhara-tower/photo-terrace", mf: "50% 50%" },
    seo: { en: { title: "Commercial space for rent in Kuwait: shops, showrooms, offices | Jawhara Al-Shuwaikh", description: "Shops, showrooms, restaurant space and offices for rent in seven commercial towers in Al-Qibla and Sharq, Kuwait City." }, ar: { title: "محلات ومعارض ومساحات تجارية للإيجار في الكويت | جوهرة الشويخ", description: "محلات ومعارض ومطاعم ومكاتب للإيجار في سبعة أبراج تجارية في القبلة وشرق بمدينة الكويت." } },
  },
  {
    slug: "full-floor-offices-kuwait", need: { space: "full-floor" },
    h1: { en: "Full-floor offices in Kuwait City", ar: "أدوار مكتبية كاملة في مدينة الكويت" },
    lead: { en: "A whole floor to one company, or several floors for a headquarters.", ar: "دور كامل لشركة واحدة، أو عدة أدوار لمقر رئيسي." },
    body: {
      en: [["One tenant, one floor", "Full floors can be requested in any of the seven towers. The leasing team confirms which floors are open and their exact area."], ["Headquarters", "Al Jawhara Tower is where Jawhara Al-Shuwaikh has its own headquarters. Shaikha Tower is planned for multinational companies and financial institutions."], ["Before you ask", "It helps to give the number of staff, the area you have in mind and the date you want to move."]],
      ar: [["دور واحد لمستأجر واحد", "يمكن طلب دور كامل في أي من الأبراج السبعة، ويؤكد فريق التأجير الأدوار المتاحة ومساحاتها الدقيقة."], ["المقار الرئيسية", "في برج الجوهرة المقر الرئيسي لجوهرة الشويخ نفسها. وبرج شيخة مهيأ للشركات متعددة الجنسيات والمؤسسات المالية."], ["قبل أن تسأل", "يفيدنا أن تذكر عدد الموظفين والمساحة التي تتصورها وموعد الانتقال."]],
    },
    picture: { id: "shaikha-tower/photo-crowns", focus: "50% 55%", m: "shaikha-tower/photo-skyline", mf: "50% 35%" },
    seo: { en: { title: "Full-floor offices for rent in Kuwait City | Jawhara Al-Shuwaikh", description: "Request a full office floor or a corporate headquarters over several floors in seven commercial towers in Al-Qibla and Sharq, Kuwait City." }, ar: { title: "دور كامل للإيجار — أدوار مكتبية في مدينة الكويت | جوهرة الشويخ", description: "اطلب دوراً مكتبياً كاملاً أو مقراً رئيسياً على عدة أدوار في سبعة أبراج تجارية في القبلة وشرق بمدينة الكويت." } },
  },
];
