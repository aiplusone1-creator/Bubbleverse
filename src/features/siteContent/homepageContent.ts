import {
  DEFAULT_SHOWCASE_CONFIG,
  type HomepageShowcaseConfig,
} from '@/features/showcase/showcaseConfig';

export interface LocalizedText { ar: string; en: string }
export interface TitleParts { before: LocalizedText; accent: LocalizedText; after: LocalizedText }
export interface TextItem { id: string; title: LocalizedText; body: LocalizedText }

export interface HomepageContent {
  banner: { enabled: boolean; text: LocalizedText; link: string };
  hero: {
    eyebrow: LocalizedText; title: TitleParts; subtitle: LocalizedText;
    ctaLabel: LocalizedText; secondaryLabel: LocalizedText; secondaryLink: string;
    priceLine: LocalizedText; trust: LocalizedText[];
  };
  showcase: HomepageShowcaseConfig;
  transformation: { eyebrow: LocalizedText; title: TitleParts; subtitle: LocalizedText };
  reviewsHeading: { eyebrow: LocalizedText; title: TitleParts; subtitle: LocalizedText };
  stories: { eyebrow: LocalizedText; title: TitleParts; subtitle: LocalizedText };
  features: {
    eyebrow: LocalizedText; title: TitleParts; subtitle: LocalizedText;
    steps: TextItem[]; guaranteeTitle: TitleParts; guaranteeBody: LocalizedText;
    guaranteePoints: LocalizedText[];
  };
  warm: {
    eyebrow: LocalizedText; title: LocalizedText; body: LocalizedText;
    image: string; imageAlt: LocalizedText; points: TextItem[];
  };
  reviewsClosing: {
    eyebrow: LocalizedText; title: TitleParts; body: LocalizedText;
    catalogLabel: LocalizedText; createLabel: LocalizedText;
  };
  faq: {
    privacyEyebrow: LocalizedText; privacyTitle: TitleParts; privacyBody: LocalizedText;
    pillars: TextItem[];
    qualityTitle: LocalizedText; qualityBody: LocalizedText;
    deliveryTitle: LocalizedText; deliveryBody: LocalizedText;
    eyebrow: LocalizedText; title: TitleParts; subtitle: LocalizedText;
    trustLines: LocalizedText[];
    items: { id: string; badge: LocalizedText; question: LocalizedText; answer: LocalizedText }[];
  };
}

const t = (ar: string, en: string): LocalizedText => ({ ar, en });
const parts = (b: LocalizedText, a: LocalizedText, af: LocalizedText): TitleParts =>
  ({ before: b, accent: a, after: af });

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  banner: { enabled: false, text: t('', ''), link: '' },
  hero: {
    eyebrow: t('حكاية مرسومة مستوحاة من ملامح طفلك', "Handcrafted Around Your Child's Real Smile"),
    title: parts(t('خلّي طفلك', 'Make Your Child the'), t('بطل حكايته', 'Real Hero'), t('بشكله واسمه الحقيقي!', 'of Their Own Story!')),
    subtitle: t('من صورة واحدة بس على موبايلك، بنحوّل طفلك لبطل كتاب مصوّر فاخر يفضل ذكرى عمره كله — وبتشوف المسودة كاملة وتوافق عليها قبل ما نطبع.', 'From one simple phone photo, we illustrate your little one into a luminous hardcover keepsake — and you approve every single page before we ever print.'),
    ctaLabel: t('صمّم قصتك من الصفر', 'Create Custom Story'),
    secondaryLabel: t('أو تصفح مكتبة القصص', 'or explore the story catalog'),
    secondaryLink: '/stories',
    priceLine: t('ابتداءً من 250 جنيه — وبتوافق على المسودة كاملة قبل الطباعة', 'From 250 EGP — approve the full draft before printing'),
    trust: [
      t('مراجعة المسودة 100% قبل الطباعة', '100% Draft Approval Before Print'),
      t('قصص بالعربي أو الإنجليزي', 'English & Arabic Editions'),
      t('غلاف مقوى فاخر أو نسخة رقمية', 'Luxury Hardcover or Digital'),
    ],
  },
  showcase: DEFAULT_SHOWCASE_CONFIG,
  transformation: {
    eyebrow: t('سحر التحوّل من أول نظرة', 'See the Storybook Transformation'),
    title: parts(t('من صورة على موبايلك...', 'From a Phone Snapshot...'), t('لبطل في كتاب حقيقي!', 'to a Storybook Star!'), t('', '')),
    subtitle: t('اسحب الخط وشوف نفس الشخصية الخيالية في البورتريه المرجعي وفي الرسم القصصي.', 'Drag the slider to compare the fictional character’s reference portrait with her storybook illustration.'),
  },
  reviewsHeading: {
    eyebrow: t('نماذج توضيحية لآراء الأهالي', 'Sample Parent Reviews'),
    title: parts(t('نماذج توضيحية:', 'Sample Reviews:'), t('كلام أمهات وآباء', 'What Parents Say'), t('', '')),
    subtitle: t('دي أمثلة توضيحية لشكل الآراء، مش تقييمات شراء موثّقة — هننشر آراء حقيقية موثّقة لما توصلنا.', 'These are illustrative sample reviews, not verified purchases — verified customer reviews will replace them as they arrive.'),
  },
  stories: {
    eyebrow: t('مكتبة لكل عمر وحلم', 'Stories for Every Age & Dream'),
    title: parts(t('اختار المغامرة', 'Pick an Adventure'), t('اللي شبه طفلك', 'Made Just for Them'), t('', '')),
    subtitle: t('سواء بيحلم يكون رائد فضاء، دكتور حيوانات، أو بطل خارق — اختار القصة حسب عمره وشغفه وابدأ التخصيص في ثواني.', 'Whether they dream of flying rockets, caring for animals, or exploring deep oceans — filter by age, interest, or future career and personalize in seconds.'),
  },
  features: {
    eyebrow: t('إزاي بتعمل قصتك؟', 'How It Works'),
    title: parts(t('في 3 خطوات بسيطة...', '3 Simple Steps to'), t('حكاية طفلك جاهزة!', 'Their Forever Book'), t('', '')),
    subtitle: t('سهّلنا عليك كل حاجة من أول اختيار القصة لحد ما طفلك يفتحها ويبتسم — وخطوة بخطوة معاك لحد باب البيت.', 'Simple from start to unboxing — share a photo, approve every page, and watch your child beam when their book arrives.'),
    steps: [
      { id: '01', title: t('اختار القصة وارفع صورة', 'Pick a Story & Add a Photo'), body: t('اختار المغامرة اللي شبه طفلك، اكتب اسمه وعمره، وارفع صورة واحدة واضحة لوشه الجميل من موبايلك.', 'Choose the adventure they will adore, add their name and age, and upload one clear photo right from your phone.') },
      { id: '02', title: t('راجع المسودة ووافق عليها', 'Review & Approve Your Draft'), body: t('بنرسم بطلاً مستوحى من ملامح طفلك ونبعتلك المسودة تراجع كل صفحة براحتك وتطلب أي تعديل قبل ما نطبع.', 'We illustrate your child into every spread and send you the complete draft so you can review and tweak freely before printing.') },
      { id: '03', title: t('طباعة فاخرة لباب البيت', 'Heirloom Print to Your Door'), body: t('أول ما توافق على المسودة، بنطبع الكتاب بغلاف مقوى فاخر وألوان زاهية ونوصّله لحد عندك — أو تستلم النسخة الرقمية فوراً.', 'Once you love every single page, we print your hardcover keepsake with vivid colors and ship it to your door — or deliver an instant digital copy.') },
    ],
    guaranteeTitle: parts(t('ضمان مراجعة المسودة', ''), t('100%', '100%'), t('قبل الطباعة', 'Draft Review Guarantee Before Printing')),
    guaranteeBody: t('حقك تشوف المسودة كاملة صفحة صفحة وتطمن لكل تفصيلة قبل ما ندخل المطبعة. رضاك وفرحة طفلك أهم حاجة عندنا.', 'You review every single illustrated page first and approve your child’s likeness before we ever start printing. Zero risk, pure joy.'),
    guaranteePoints: [
      t('بتراجع المسودة كاملة وتوافق عليها قبل الطباعة', 'Preview every illustrated page before printing'),
      t('تعديلات مرنة لحد ما تطمن وتفرح بالنتيجة', 'Flexible tweaks until every smile feels just right'),
      t('مفيش أي مفاجآت — اللي بتوافق عليه هو اللي بيوصلك', 'Zero surprises — what you approve is what arrives'),
    ],
  },
  warm: {
    eyebrow: t('اللحظة اللي بنعملها عشانها', 'The moment we make it for'),
    title: t('مش مجرد كتاب… دي اللحظة اللي عينيه هتلمع فيها', 'Not just a book — the moment their eyes light up'),
    body: t('أول ما يفتح الكتاب ويلاقي نفسه البطل، هتحس إن كل صفحة اتعملت عشانه هو بس. إحنا بنصمم الحكاية، وانت بتعيش اللحظة معاه.', 'The first time they open the book and find themselves as the hero, every page feels made only for them. We craft the story; you live the moment together.'),
    image: '/showcase/reviews/review-seif.webp',
    imageAlt: t('أم مصرية تقرأ قصة مصوّرة مع ابنها والفقاعات تخرج من صفحات الكتاب', 'An Egyptian mother reading a personalized storybook with her son as bubbles float from the pages'),
    points: [
      { id: 'keepsake', title: t('ذكرى بتفضل معاه', 'A keepsake that lasts'), body: t('كتاب باسمه وملامحه، يرجعله وهو كبير ويفتكر إنه كان البطل.', 'A book with their name and face, to rediscover years later as the hero.') },
      { id: 'bedtime', title: t('حكاية قبل النوم', 'A bedtime ritual'), body: t('قصة هادية ومبهجة تخلي وقت القراءة أحلى وقت في اليوم.', 'A gentle, joyful story that makes reading time the best part of the day.') },
      { id: 'confidence', title: t('ثقة بتكبر معاه', 'Confidence that grows'), body: t('لما الطفل يشوف نفسه بطل، بيصدق إنه يقدر يعمل أي حاجة.', 'When a child sees themselves as the hero, they believe they can do anything.') },
    ],
  },
  reviewsClosing: {
    eyebrow: t('هدية هتفضل ذكرى العمر كله', 'A Keepsake They Will Treasure Forever'),
    title: parts(t('جاهز تشوف الفرحة', 'Ready to See Their'), t('في عيون طفلك؟', 'Eyes Light Up?'), t('', '')),
    body: t('اختار حكايته دلوقتي أو صمّم قصة مخصوصة من الصفر — وبتراجع المسودة كاملة 100% قبل الطباعة.', 'Pick their adventure today or craft a custom tale from scratch — with 100% draft approval before we ever print.'),
    catalogLabel: t('تصفح مكتبة القصص', 'Explore Story Catalog'),
    createLabel: t('صمّم قصتك من الصفر', 'Create Custom Story'),
  },
  faq: {
    privacyEyebrow: t('ميثاق الأمان والخصوصية للأهل', 'Parent Photo Privacy Pledge'),
    privacyTitle: parts(t('درع خصوصية صور أطفالك', ''), t('100%', '100%'), t('', 'Child Photo Privacy Shield')),
    privacyBody: t('أنت بتأتمنّا على صورة طفلك عشان نصنع له ذكرى جميلة — عشان كده بنوضح لك بصراحة الصورة بتروح فين حالياً وإيه التزامنا.', "You trust us with your child's photo to craft a lifelong keepsake — so here is plainly where the photo goes today and what we commit to."),
    pillars: [
      { id: 'no-ads', title: t('بدون استخدام في أي إعلان', 'Zero Public Ads Usage'), body: t('لن نستخدم صورة طفلك أو كتابه في أي إعلان أبداً بدون موافقة كتابية صريحة منك.', "We never use your child's photo or custom storybook in any advertisement or public showcase without your explicit written consent.") },
      { id: 'no-training', title: t('بدون تدريب نماذج ذكاء عام', 'No Public AI Model Training'), body: t('حالياً في مرحلة التجربة الصورة بتفضل على جهازك ولا تُرفع لخادم عندنا، ولا تُستخدم في تدريب أي نماذج عامة.', 'During the current trial the photo stays on your device and is not uploaded to our server, and it is never used for public AI model training.') },
      { id: 'on-device', title: t('الصورة على جهازك حالياً', 'Photo Stays on Your Device (Trial)'), body: t('في الوضع الحالي الصورة لا تغادر جهازك أصلاً. ولو فعّلنا الرفع للخادم مستقبلاً، هنحذفها بعد التسليم أو فور طلبك — التفاصيل في سياسة الخصوصية.', 'Right now the photo never leaves your device. If server upload launches later, photos will be deleted after delivery or immediately on request — see our Privacy Policy.') },
      { id: 'pre-print-approval', title: t('موافقة 100% قبل الطباعة', '100% Pre-Print Approval'), body: t('تراجع المسودة الكاملة لكل صفحة وتوافق على شكل طفلك وتفاصيل القصة قبل ما تبدأ الطباعة.', 'You review the complete page-by-page draft and approve every illustration and line of text before we ever send your book to print.') },
    ],
    qualityTitle: t('لوحة شخصية مرجعية ومراجعة مسودة', 'Character Sheet + Draft Review'),
    qualityBody: t('بنرسم بطلاً مستوحى من ملامح طفلك بلوحة مرجعية ومراجعة فنية عبر 15–25 صفحة، وبتراجع المسودة كاملة وتوافق عليها قبل الطباعة.', 'Each book uses a character reference sheet inspired by your child and art-direction checks across 15–25 pages — and you approve the full draft before printing.'),
    deliveryTitle: t('توصيل داخل مصر — مواعيد تقديرية', 'Delivery in Egypt — Estimated Timing'),
    deliveryBody: t('تقديرياً طباعة وشحن محلي داخل مصر خلال 3–5 أيام عمل بعد موافقتك على المسودة وبدء الطباعة — بنأكد الموعد على واتساب.', 'Estimated local print & courier delivery in Egypt in 3–5 business days after draft approval and print start — confirmed on WhatsApp.'),
    eyebrow: t('أسئلة تهم كل أم وأب', 'Answers Parents Ask First'),
    title: parts(t('كل إجابة واضحة', 'Clear Answers'), t('قبل ما تطلب', 'Before You Order'), t('', '')),
    subtitle: t('جمعنالك أهم 6 أسئلة بتسألها العائلات عن خصوصية الصور، جودة الرسومات، سرعة الشحن، وطرق الدفع — بإجابات صريحة ومباشرة.', 'Straightforward answers to the 6 questions families care about most — photo privacy, likeness, delivery estimates, payment, and languages.'),
    trustLines: [
      t('حالياً الصورة على جهازك — التفاصيل في الخصوصية', 'Photo currently stays on your device — see Privacy'),
      t('مراجعة كاملة للمسودة مع تعديلات مجانية قبل الطباعة', 'Full draft review with free tweaks before printing'),
      t('عربي • إنجليزي • نسخ ثنائية اللغة', 'Arabic • English • Bilingual editions'),
    ],
    items: [
      { id: 'faq-privacy', badge: t('الخصوصية وحذف الصور', 'Photo Privacy'), question: t('هل صور طفلي في أمان؟ وهل بتتشارك في إعلانات أو تفضل محفوظة عندكم؟', "Are my child's photos safe? Are they ever shared in ads or kept indefinitely?"), answer: t('أمان صور أطفالك خط أحمر عندنا. حالياً في مرحلة التجربة الصورة بتفضل على جهازك ولا تُرفع لخادم عندنا. ولا تُستخدم أبداً في أي إعلان أو تدريب نماذج عامة بدون موافقة كتابية صريحة. ولو فعّلنا الرفع مستقبلاً، سياستنا حذف الصورة بعد التسليم وتأكيد رضاك أو فور طلبك — راجع صفحة الخصوصية.', "Your child's privacy is non-negotiable. During the current trial the photo stays on your device and is not uploaded to our server. It is never used in advertisements or public AI training without explicit written consent. If server upload launches later, our policy is deletion after delivery and your confirmation, or immediately on request — see the Privacy Policy page.") },
      { id: 'faq-likeness', badge: t('ثبات الملامح والجودة', 'Artisan Quality'), question: t('إزاي بتحافظوا على شبه طفلي في صفحات الكتاب (15–25 صفحة)؟', 'How do you keep my child recognisable across the 15–25 illustrated pages?'), answer: t('بنجهّز لوحة شخصية مرجعية مستوحاة من صورة طفلك (شكل الشعر والابتسامة والملابس) ونرسم المشاهد بالاعتماد عليها مع مراجعة فنية، بهدف إن طفلك يتعرف على نفسه في القصة. دي رسومات فنية مستوحاة من ملامحه، مش نسخة فوتوغرافية في كل صفحة — وعشان كده بتراجع المسودة كاملة وتوافق عليها قبل الطباعة، وتطلب تعديل أي تفصيلة.', "We build a character reference sheet inspired by your child's photo (hair, smile, outfit) and illustrate scenes against it with art-direction review, aiming for a hero your child recognises as themselves. These are artistic illustrations inspired by their features, not a photographic copy on every page — which is why you review and approve the full draft before printing and can request tweaks.") },
      { id: 'faq-delivery', badge: t('مواعيد التوصيل التقديرية', 'Delivery Estimates'), question: t('الكتاب بيوصل في قد إيه داخل مصر؟', 'How fast is delivery within Egypt?'), answer: t('دي مواعيد تقديرية مش وعد ملزم: النسخة الرقمية عادةً خلال 1–2 يوم عمل بعد موافقتك على المسودة، والكتاب المطبوع تقديرياً 3–5 أيام عمل داخل مصر بعد موافقتك على المسودة وبدء الطباعة. الموعد النهائي بنأكده معاك على واتساب قبل التنفيذ، وممكن يتغير حسب المحافظة وضغط الطباعة.', 'These are estimates, not a binding promise: digital editions usually arrive within 1–2 business days after draft approval, and printed hardcovers are estimated at 3–5 business days within Egypt after draft approval and print start. We confirm the final timing with you on WhatsApp before production; it can vary by governorate and print load.') },
      { id: 'faq-payment', badge: t('الدفع والعربون', 'Deposit & Payments'), question: t('ليه في عربون 50% للنسخة المطبوعة؟ وإيه طرق الدفع المتاحة؟', 'Why is there a 50% deposit for printed books, and which payment methods are supported?'), answer: t('لأن كل كتاب يُرسم ويُطبع خصيصاً باسم وملامح طفلك فقط ولا يمكن إعادة بيعه لحد تاني، عربون الـ 50% بيحجز جلسة الرسم المخصصة ودورك في الطباعة مع الاحتفاظ بحقك الكامل في مراجعة المسودة قبل التنفيذ، والباقي عند تأكيد الطباعة أو الاستلام. الدفع الحالي داخل مصر تحويل يدوي عبر إنستاباي (InstaPay) أو فودافون كاش، وبنأكد الاستلام والطلب معاك على واتساب. الدفع بالكروت غير متاح حالياً.', "Because every hardcover book is custom-illustrated and individually printed with your child's name and likeness, it can never be resold. The 50% deposit reserves your dedicated illustration session and print slot while keeping your 100% pre-print review protection, with the remaining balance settled at print confirmation or delivery. Payment in Egypt is currently a manual InstaPay or Vodafone Cash transfer, confirmed with you on WhatsApp. Card payment is not available yet.") },
      { id: 'faq-approval', badge: t('مراجعة وتعديلات مجانية', '100% Draft Approval'), question: t('لو حبيت أعدّل تعبير أو تفصيلة في رسمة أو نص قبل الطباعة، هل التعديلات متاحة؟', 'Can I request tweaks to an illustration or wording before my book goes to print?'), answer: t('أكيد! مش بنطبع أي نسخة إلا بعد ما تشوف المسودة الكاملة صفحة بصفحة وتبعتلنا موافقتك الواضحة بنسبة 100%. لو حسّيت إن في تفصيلة في الملامح أو لون أو جملة محتاجة لمسة بسيطة، بنعدلها مجاناً لحد ما تكون راضي ومطمن تماماً إن النتيجة هتفرح طفلك.', 'Yes — we never send a book to print without your explicit 100% sign-off. You receive the full digital draft page by page and can request free tweaks to likeness details, expressions, or wording until every spread feels just right.') },
      { id: 'faq-languages', badge: t('اللغات والنسخ الثنائية', 'Languages & Editions'), question: t('هل القصص متاحة بالعربي والإنجليزي أو بنسخة ثنائية اللغة؟', 'Are stories available in Arabic, English, or Bilingual editions?'), answer: t('نعم! تقدر تختار لغة كتاب طفلك باللغة العربية السلسة الدافئة، أو الإنجليزية الطبيعية، أو نسخة ثنائية اللغة (عربي + إنجليزي) تساعد طفلك يربط بين اللغتين بمتعة في نفس القصة، مع تنسيق طباعة احترافي يراعي اتجاه القراءة الصحيح لكل لغة.', 'Yes! Choose warm, natural Arabic, fluent English, or a Bilingual (Arabic + English) edition — perfect for bilingual households and building reading confidence in both languages with proper directional typography and layout.') },
    ],
  },
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Deep-merge stored JSON over defaults; arrays replace only when non-empty. */
export function mergeHomepageContent(stored: unknown): HomepageContent {
  const merge = (base: unknown, over: unknown): unknown => {
    if (Array.isArray(base)) return Array.isArray(over) && over.length > 0 ? over : base;
    if (isRecord(base)) {
      if (!isRecord(over)) return base;
      const out: Record<string, unknown> = { ...base };
      for (const key of Object.keys(base)) {
        if (key in over) out[key] = merge(base[key], over[key]);
      }
      return out;
    }
    return typeof over === typeof base ? over : base;
  };
  return merge(DEFAULT_HOMEPAGE_CONTENT, stored) as HomepageContent;
}

export const pick = (text: LocalizedText, isAr: boolean) => (isAr ? text.ar : text.en);
