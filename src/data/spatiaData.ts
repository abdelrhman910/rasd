import {
  BilingualText,
  CompletedProject,
  HelpFaqItem,
  IntroChapter,
  MenuCategory,
} from '../types/spatia';

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'home',
    label: { en: 'Home', ar: 'الرئيسية' },
    description: {
      en: 'Introduction video & quick start',
      ar: 'فيديو تعريفي وبداية سريعة',
    },
  },
  {
    id: 'projects',
    label: { en: 'Projects', ar: 'المشاريع' },
    description: {
      en: 'Completed deployments across Egypt',
      ar: 'المشاريع المنجزة في مناطق التوسع بمصر',
    },
  },
  {
    id: 'about',
    label: { en: 'About Us', ar: 'من نحن' },
    description: {
      en: 'How Rasd powers telecom & real estate',
      ar: 'كيف تدعم رصد قطاعي الاتصالات والعقارات',
    },
  },
  {
    id: 'forecast',
    label: { en: 'Growth Forecast', ar: 'توقعات النمو' },
    description: {
      en: 'Interactive 2018-2030 urban growth forecast (DEMO)',
      ar: 'لوحة توقعات النمو العمراني 2018-2030 (تجريبي)',
    },
  },
  {
    id: 'contact',
    label: { en: 'Contact Us', ar: 'تواصل معنا' },
    description: {
      en: 'Request a satellite audit & Cairo offices',
      ar: 'طلب دراسة منطقة جديدة والتواصل المباشر',
    },
  },
  {
    id: 'help',
    label: { en: 'Help', ar: 'المساعدة' },
    description: {
      en: 'FAQs & platform guide',
      ar: 'الأسئلة الشائعة ودليل الاستخدام',
    },
  },
  {
    id: 'ask',
    label: { en: 'Ask Rasd', ar: 'اسأل رصد' },
    description: {
      en: 'AI assistant · Ask about anything',
      ar: 'مساعد ذكي للإجابة عن أي سؤال',
    },
  },
  {
    id: 'account',
    label: { en: 'Account & Sign In', ar: 'الحساب وتسجيل الدخول' },
    description: {
      en: 'Profile, saved audits & cloud bookmarks',
      ar: 'الملف الشخصي والطلبات والمحفوظات السحابية',
    },
  },
];

export const INTRO_CHAPTERS: IntroChapter[] = [
  {
    id: 'scan',
    startSec: 0,
    endSec: 4.0,
    label: { en: 'Satellite Scan', ar: 'المسح الفضائي' },
    caption: {
      en: 'We analyze multi-date satellite imagery to detect urban growth early.',
      ar: 'نحلل صور الأقمار الصناعية لرصد التغيرات والنمو العمراني مبكراً.',
    },
  },
  {
    id: 'telecom',
    startSec: 4.0,
    endSec: 8.0,
    label: { en: 'Telecom Towers', ar: 'أبراج الاتصالات' },
    caption: {
      en: 'Plan optimal cell tower sites before areas become crowded.',
      ar: 'خطط لمواقع أبراج الشبكات بكفاءة قبل تكدس السكان.',
    },
  },
  {
    id: 'realestate',
    startSec: 8.0,
    endSec: 12.0,
    label: { en: 'Real Estate', ar: 'الاستثمار العقاري' },
    caption: {
      en: 'Spot emerging growth corridors early for high-yield investment.',
      ar: 'اكتشف محاور التوسع الواعدة للاستثمار العقاري المبكر.',
    },
  },
  {
    id: 'brand',
    startSec: 12.0,
    endSec: 16.0,
    label: { en: 'Rasd AI', ar: 'منصة رصد' },
    caption: {
      en: 'From space imagery to smarter infrastructure decisions across Egypt.',
      ar: 'من الفضاء إلى قرارات أذكى للبنية التحتية في مصر.',
    },
  },
];

export const WEBSITE_COPY = {
  home: {
    headline: {
      en: 'Urban growth intelligence, simplified.',
      ar: 'ذكاء النمو العمراني، ببساطة.',
    },
    subline: {
      en: 'Watch our quick intro, then pick your sector below.',
      ar: 'شاهد المقدمة السريعة، ثم اختر مجالك أدناه.',
    },
    telecomTileTitle: { en: 'Telecom', ar: 'الاتصالات' },
    telecomTileHint: { en: 'Plan towers early', ar: 'تخطيط الأبراج مبكراً' },
    realEstateTileTitle: { en: 'Real Estate', ar: 'العقارات' },
    realEstateTileHint: { en: 'Spot growth zones', ar: 'اكتشاف مناطق النمو' },
    primaryCta: { en: 'Request Satellite Audit', ar: 'اطلب دراسة قمر صناعي' },
    secondaryCta: { en: 'Explore Completed Projects', ar: 'استكشف المشاريع المنجزة' },
  },
  kicker: {
    en: 'Satellite AI & Urban Analytics',
    ar: 'ذكاء الأقمار الصناعية وتحليل النمو العمراني',
  },
  aboutTitle: {
    en: 'Detect Urban Growth. Plan Network Infrastructure.',
    ar: 'اكشف النمو العمراني. خطط البنية التحتية مبكراً.',
  },
  aboutSubtitle: {
    en: 'We use satellite imagery and AI to detect urban changes, track city growth, and identify areas with potential for future development. Our insights help telecom operators plan network expansion ahead of rising demand and enable real estate companies to spot emerging investment opportunities before areas become fully developed.',
    ar: 'نستخدم صور الأقمار الصناعية والذكاء الاصطناعي لرصد التغيرات العمرانية، وتتبع نمو المدن، وتحديد المناطق الواعدة للتطوير المستقبلي. تساعد نتائجنا شركات الاتصالات على تخطيط الأبراج قبل زيادة الطلب، وتمكّن شركات التطوير العقاري من اقتناص الفرص الاستثمارية مبكراً قبل اكتمال العمران.',
  },
  capabilities: {
    telecom: {
      category: { en: 'Telecommunications', ar: 'الاتصالات' },
      title: {
        en: 'Predictive Cell Site Planning',
        ar: 'التخطيط التنبؤي لمواقع أبراج الشبكات',
      },
      description: {
        en: 'Strategically plan and position cellular tower locations well before demographic influx causes congestion, eliminating rushed, low-efficiency reactive rollouts and costly post-handover infills.',
        ar: 'تخطيط مواقع أبراج الاتصالات بشكل استراتيجي قبل تكدس السكان وحدوث الازدحام، مما يجنّب الشبكة التصميم المتسرع منخفض الكفاءة أو التكاليف المرتفعة بعد الإشغال.',
      },
      bullets: [
        {
          en: 'Proactive tower candidate coordinates based on verified expansion corridors',
          ar: 'إحداثيات استباقية مرشحة للأبراج بناءً على محاور التوسع المحققة',
        },
        {
          en: 'Line-of-sight and backhaul viability prior to physical occupancy',
          ar: 'دراسة خط الرؤية وجاهزية الربط الخلفي قبل الإشغال الفعلي',
        },
        {
          en: 'Prevention of network saturation and subscriber call drops',
          ar: 'منع تشبع الشبكة وانقطاع المكالمات لدى المشتركين',
        },
      ],
      footerLeft: { en: 'Proactive Network Planning', ar: 'تخطيط شبكات استباقي' },
      footerRight: { en: 'Zero Post-Congestion Panic', ar: 'بدون ضغط ما بعد الازدحام' },
    },
    realestate: {
      category: { en: 'Real Estate Investment', ar: 'الاستثمار العقاري' },
      title: {
        en: 'High-Yield Land Corridor Discovery',
        ar: 'اكتشاف محاور الأراضي عالية العائد',
      },
      description: {
        en: 'Direct developer and investment fund attention toward emerging growth belts before public market saturation, unlocking early land acquisition opportunities at peak investment yields.',
        ar: 'توجيه أنظار المطورين وصناديق الاستثمار نحو أحزمة النمو الصاعدة قبل تشبع السوق، مما يتيح فرص استحواذ مبكرة على الأراضي بأعلى عائد استثماري.',
      },
      bullets: [
        {
          en: 'Early identification of infrastructure grading and arterial roads',
          ar: 'تحديد مبكر لأعمال تمهيد البنية التحتية والطرق الرئيسية',
        },
        {
          en: 'Quantified monthly sprawl velocity metrics (built-up m² / km²)',
          ar: 'مقاييس كمية شهرية لسرعة الزحف العمراني (م² مبني / كم²)',
        },
        {
          en: 'Reliable forecasting of demographic demand direction',
          ar: 'تنبؤ موثوق لاتجاهات الطلب السكاني المستقبلي',
        },
      ],
      footerLeft: { en: 'Early Land Acquisition', ar: 'استحواذ مبكر على الأراضي' },
      footerRight: { en: 'Maximum Capital Yield', ar: 'أعلى عائد لرأس المال' },
    },
  },
  projectsHeader: {
    kicker: { en: 'Field Deployments', ar: 'المشاريع المنجزة' },
    title: { en: 'Projects', ar: 'المشاريع' },
    subtitle: {
      en: 'Proven deployments and field validation across Egypt’s major urban expansion zones.',
      ar: 'مشاريع منجزة وتحقق ميداني عبر أبرز مناطق التوسع العمراني في مصر.',
    },
  },
  contact: {
    kicker: { en: 'Get In Touch', ar: 'تواصل معنا' },
    title: { en: 'Contact Us', ar: 'تواصل معنا' },
    subtitle: {
      en: 'Request a satellite audit for your target area in Egypt.',
      ar: 'اطلب دراسة رصد بالأقمار الصناعية لمنطقتك المستهدفة في مصر.',
    },
    officePrimary: {
      en: 'Smart Village, Building B12, Cairo-Alex Desert Road, Giza',
      ar: 'القرية الذكية، مبنى B12، طريق القاهرة الإسكندرية الصحراوي، الجيزة',
    },
    officeSecondary: {
      en: 'Sector 1, North 90th St, New Cairo',
      ar: 'القطاع الأول، شارع التسعين الشمالي، القاهرة الجديدة',
    },
    email: 'contact@rasd.ai',
    phone: '+20 (2) 3537-8900 / +20 100 482 9110',
    responseSla: {
      en: 'Response time under 24 hours',
      ar: 'الرد خلال أقل من ٢٤ ساعة',
    },
  },
  help: {
    kicker: { en: 'Support & Guide', ar: 'الدعم والإرشاد' },
    title: { en: 'Help', ar: 'المساعدة' },
    subtitle: {
      en: 'Quick answers on how Rasd works and how to request a study.',
      ar: 'إجابات سريعة حول آلية عمل رصد وكيفية طلب دراسة.',
    },
  },
  ask: {
    kicker: { en: 'AI Assistant', ar: 'المساعد الذكي' },
    title: { en: 'Ask Rasd', ar: 'اسأل رصد' },
    subtitle: {
      en: 'Ask anything about change detection, telecom planning, real estate corridors, or any general question.',
      ar: 'اسأل عن رصد التغيرات العمرانية، تخطيط الأبراج، الاستثمار العقاري، أو أي سؤال عام.',
    },
  },
};

export const COMPLETED_PROJECTS: CompletedProject[] = [
  {
    id: 'nac',
    imageSrc: '/assets/projects/nac.jpg',
    name: {
      en: 'New Administrative Capital (NAC)',
      ar: 'العاصمة الإدارية الجديدة',
    },
    corridor: {
      en: 'East Cairo Urban Corridor (R5 & R7 Districts)',
      ar: 'محور شرق القاهرة العمراني (الأحياء R5 و R7)',
    },
    areaKm2: 180,
    accuracyPct: 97.2,
    periodMonths: 36,
    telecomImpact: {
      en: 'Recommended 42 macro tower locations 14 months before residential occupancy, saving 28% in emergency survey and deployment CapEx.',
      ar: 'ترشيح ٤٢ موقعاً لأبراج الماكرو قبل الإشغال السكني بـ ١٤ شهراً، مما وفر ٢٨٪ من تكاليف المسح والتنفيذ الطارئ.',
    },
    realEstateImpact: {
      en: 'Identified arterial road grading early, allowing developers to acquire 14 strategic commercial land parcels before public auction price hikes.',
      ar: 'رصد تمهيد المحاور الرئيسية مبكراً، مما أتاح للمطورين الاستحواذ على ١٤ قطعة تجارية استراتيجية قبل ارتفاع أسعار المزادات.',
    },
  },
  {
    id: 'zayed',
    imageSrc: '/assets/projects/zayed.jpg',
    name: {
      en: 'New Zayed & Sphinx Corridor',
      ar: 'زايد الجديدة ومحور سفنكس',
    },
    corridor: {
      en: 'West Cairo Expansion Belt (Dahshur Link)',
      ar: 'حزام توسع غرب القاهرة (وصلة دهشور)',
    },
    areaKm2: 125,
    accuracyPct: 96.5,
    periodMonths: 24,
    telecomImpact: {
      en: 'Pinpointed 26 micro-cell and macro-pole candidate sites with verified road access, eliminating radio shadow zones.',
      ar: 'تحديد ٢٦ موقعاً مرشحاً لخلايا الميكرو وأعمدة الماكرو بمسارات وصول محققة، لإلغاء مناطق الظل الإذاعي.',
    },
    realEstateImpact: {
      en: 'Tracked +41.2% year-over-year compound construction sprawl westward toward Sphinx International Airport.',
      ar: 'تتبع توسع الكمبوندات بنسبة +٤١.٢٪ سنوياً باتجاه الغرب نحو مطار سفنكس الدولي.',
    },
  },
  {
    id: 'alamein',
    imageSrc: '/assets/projects/alamein.jpg',
    name: {
      en: 'New Alamein Coastal Belt',
      ar: 'الشريط الساحلي بالعلمين الجديدة',
    },
    corridor: {
      en: 'Mediterranean Coast & Southern University Hub',
      ar: 'ساحل البحر المتوسط والمحور الجامعي الجنوبي',
    },
    areaKm2: 220,
    accuracyPct: 95.8,
    periodMonths: 30,
    telecomImpact: {
      en: 'Designed dynamic capacity zones handling 400% summer traffic surges without idle winter operational waste.',
      ar: 'تصميم مناطق سعة ديناميكية تستوعب قفزة الصيف ٤٠٠٪ دون هدر تشغيلي خلال فصل الشتاء.',
    },
    realEstateImpact: {
      en: 'Differentiated between temporary beachfront construction and permanent residential growth for long-term retail planning.',
      ar: 'التمييز بين الإنشاءات الساحلية الموسمية والنمو السكني الدائم لتخطيط المراكز التجارية طويلة الأجل.',
    },
  },
];

export const HELP_FAQS: HelpFaqItem[] = [
  {
    id: 'faq-1',
    question: {
      en: 'How does Rasd detect urban growth from satellite imagery?',
      ar: 'كيف ترصد منصة رصد النمو العمراني من صور الأقمار الصناعية؟',
    },
    answer: {
      en: 'We compare multi-date satellite orthophotos over your target area using AI change detection to identify road grading, foundation cuts, new buildings, and sprawl velocity (built-up m² per km²).',
      ar: 'نقارن صور الأقمار الصناعية متعددة التواريخ لنفس المنطقة عبر نماذج الذكاء الاصطناعي لرصد تمهيد الطرق، الحفر، المباني الجديدة، وسرعة التوسع العمراني الشهرية.',
    },
  },
  {
    id: 'faq-2',
    question: {
      en: 'How do telecom operators benefit from these results?',
      ar: 'كيف تستفيد شركات الاتصالات من نتائج التحليل؟',
    },
    answer: {
      en: 'Operators receive proactive tower candidate locations and line-of-sight/backhaul viability months before residents move in, avoiding rushed, low-efficiency reactive network designs.',
      ar: 'تحصل شركات الاتصالات على إحداثيات استباقية لمواقع الأبراج ودراسة خط الرؤية والربط الخلفي قبل تكدس السكان، مما يمنع التصميم المتسرع أو ضعف الشبكة.',
    },
  },
  {
    id: 'faq-3',
    question: {
      en: 'How do real estate companies use the same urban growth data?',
      ar: 'كيف تستخدم شركات التطوير العقاري نفس النتائج؟',
    },
    answer: {
      en: 'Developers and investment funds spot emerging growth corridors early—tracking arterial road grading and construction momentum before public market saturation and price spikes.',
      ar: 'يستفيد المطورون العقاريون من رصد المحاور الصاعدة مبكراً وتتبع سرعة البناء وتمهيد الطرق قبل تشبع السوق وارتفاع الأسعار.',
    },
  },
  {
    id: 'faq-4',
    question: {
      en: 'How can I request a satellite audit for a new area?',
      ar: 'كيف يمكنني طلب دراسة لمنطقة جديدة؟',
    },
    answer: {
      en: 'Tap "Request Satellite Audit" on Home or open the menu and select "Contact Us", enter your details and target area in Egypt, and our Cairo team will respond within 24 hours.',
      ar: 'اضغط على "اطلب دراسة قمر صناعي" في الرئيسية أو افتح القائمة واختر "تواصل معنا"، وأدخل بياناتك والمنطقة المستهدفة وسيتواصل معك فريقنا خلال ٢٤ ساعة.',
    },
  },
];

export const ASK_SUGGESTED_PROMPTS: BilingualText[] = [
  {
    en: 'How does Rasd help telecom operators avoid congestion?',
    ar: 'كيف تساعد رصد شركات الاتصالات في تجنب الازدحام؟',
  },
  {
    en: 'What results were achieved in the New Administrative Capital?',
    ar: 'ما النتائج المحققة في مشروع العاصمة الإدارية الجديدة؟',
  },
  {
    en: 'How do real estate companies spot early investment corridors?',
    ar: 'كيف تكتشف الشركات العقارية مناطق الاستثمار مبكراً؟',
  },
  {
    en: 'Compare New Zayed and New Alamein project results.',
    ar: 'قارن بين نتائج مشروعي زايد الجديدة والعلمين الجديدة.',
  },
  {
    en: 'How accurate is satellite change detection and how does it work?',
    ar: 'ما دقة رصد التغيرات الفضائية وكيف يعمل النظام؟',
  },
  {
    en: 'How can we request a satellite audit for a new area?',
    ar: 'كيف نطلب دراسة بالأقمار الصناعية لمنطقة جديدة؟',
  },
];

export const getText = (text: BilingualText, lang: 'en' | 'ar'): string => text[lang];
