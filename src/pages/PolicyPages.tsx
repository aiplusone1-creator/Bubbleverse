import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ImmersiveBackground from '@/components/ImmersiveBackground';
import { useLanguage } from '@/hooks/useLanguage';
import { usePageMeta } from '@/hooks/usePageMeta';

export const WHATSAPP_DISPLAY = '+201000644544';
export const WHATSAPP_LINK = 'https://wa.me/201000644544';

type Section = { hAr: string; hEn: string; bAr: string[]; bEn: string[] };
type PageDef = { titleAr: string; titleEn: string; introAr: string; introEn: string; sections: Section[] };

const UPDATED_AR = 'آخر تحديث: ديسمبر 2026 — دي مسودة سياسات مرحلة الإطلاق التجريبي، وقابلة للتحديث مع تطور الخدمة. أي تحديث جوهري هنعلنه هنا.';
const UPDATED_EN = 'Last updated: December 2026 — these are launch/trial-phase policies and may be updated as the service evolves. Material changes will be announced here.';

const PAGES: Record<string, PageDef> = {
  privacy: {
    titleAr: 'سياسة الخصوصية', titleEn: 'Privacy Policy',
    introAr: 'خصوصية طفلك وصورته أولوية عندنا. الصفحة دي بتوضح بصراحة إيه البيانات اللي بنتعامل معاها حالياً وإزاي.',
    introEn: "Your child's privacy and photo come first. This page explains plainly what data we handle today and how.",
    sections: [
      { hAr: 'صورة الطفل — الوضع الحالي (مرحلة التجربة)', hEn: "Child photo — current state (trial phase)",
        bAr: ['حالياً، عند رفع صورة طفلك في الموقع، الصورة بتفضل على جهازك (متصفحك) ولا تُرفع إلى خادم تابع لنا. بنستخدمها محلياً للمعاينة ومساعدتك في إعداد الطلب.',
             'لا نستخدم صورة طفلك أو كتابه في أي إعلان أو عرض عام، ولا في تدريب نماذج ذكاء اصطناعي عامة، بدون موافقة كتابية صريحة منك.'],
        bEn: ['Today, when you add your child\'s photo on the site, it stays on your device (your browser) and is not uploaded to a server we operate. It is used locally for preview and preparing your order.',
              'We never use your child\'s photo or book in advertising or public showcases, nor for training general AI models, without your explicit written consent.'] },
      { hAr: 'لو فعّلنا الرفع للخادم مستقبلاً', hEn: 'If server upload launches later',
        bAr: ['لو أطلقنا مستقبلاً رفع الصور لخادم آمن لإنتاج القصة، هنحدّث السياسة دي قبل الإطلاق، وسياستنا المعلنة: استخدام الصورة فقط لإنتاج قصة طفلك، وحذفها بعد تسليم الطلب وتأكيد رضاك، أو فور طلبك في أي وقت، وعدم استخدامها في إعلانات أو تدريب نماذج بدون موافقة كتابية.'],
        bEn: ['If we later launch secure server upload to produce stories, we will update this policy before launch. Our stated policy: the photo is used only to produce your child\'s story, deleted after delivery and your confirmation or immediately on your request, and never used in ads or model training without written consent.'] },
      { hAr: 'بيانات الطلب والتواصل', hEn: 'Order and contact data',
        bAr: ['عند إتمام طلب، بنحتاج بيانات التواصل والتوصيل (الاسم، رقم الهاتف/واتساب، المدينة والعنوان للنسخ المطبوعة) عشان ننفذ الطلب ونتواصل معاك لتأكيده ومراجعة المسودة. في مرحلة التجربة الحالية قد تُحفظ بيانات الطلب محلياً على جهازك، ويتم تأكيد الطلب معانا عبر واتساب.',
             'لا نبيع بياناتك لأي طرف ثالث. قد نشارك الحد الأدنى اللازم مع شركة الشحن لتوصيل النسخ المطبوعة داخل مصر.'],
        bEn: ['To fulfil an order we need contact and delivery details (name, phone/WhatsApp, city and address for printed copies) to produce it, confirm it with you, and share the draft for review. During the current trial, order data may be stored locally on your device and the order is confirmed with us over WhatsApp.',
              'We do not sell your data. We may share the minimum necessary details with the courier to deliver printed copies within Egypt.'] },
      { hAr: 'حقوقك والتواصل', hEn: 'Your rights and contact',
        bAr: [`تقدر تطلب في أي وقت معرفة أو تصحيح أو حذف بياناتك اللي عندنا، أو سحب موافقتك، عبر واتساب ${WHATSAPP_DISPLAY}. لا يوجد بريد إلكتروني رسمي حالياً — واتساب هو وسيلة التواصل الرسمية.`,
             'الموقع قد يستخدم تخزيناً محلياً في متصفحك لحفظ تفضيل اللغة وسلة التسوق ومسودة الطلب. تقدر تمسحه من إعدادات المتصفح في أي وقت.'],
        bEn: [`You may ask at any time to access, correct, or delete data we hold about you, or withdraw consent, via WhatsApp ${WHATSAPP_DISPLAY}. There is no official email yet — WhatsApp is our official contact channel.`,
              'The site may use local browser storage for language preference, cart, and order drafts. You can clear it in your browser settings at any time.'] },
    ],
  },
  terms: {
    titleAr: 'الشروط والأحكام', titleEn: 'Terms & Conditions',
    introAr: 'باستخدامك موقع بابل فيرس وطلبك قصة أو منتج، أنت توافق على الشروط دي.',
    introEn: 'By using the Bubbleverse site and ordering a story or product, you agree to these terms.',
    sections: [
      { hAr: 'الخدمة والأسعار الحالية', hEn: 'Service and current prices',
        bAr: ['بابل فيرس بيقدم قصص أطفال مصورة مخصصة باسم طفلك وبطل مستوحى من ملامحه، بالعربية و/أو الإنجليزية، داخل مصر وبالجنيه المصري فقط حالياً.',
             'الأسعار الحالية (قابلة للتغيير قبل تأكيد الطلب، والسعر النهائي يُؤكَّد معاك على واتساب): النسخة الرقمية 250 جنيه، النسخة المطبوعة 15 صفحة 490 جنيه، النسخة المطبوعة 25 صفحة 740 جنيه. إضافات ومنتجات أخرى بأسعارها المعلنة في صفحاتها.'],
        bEn: ['Bubbleverse offers personalized illustrated children\'s stories featuring your child\'s name and a hero inspired by their features, in Arabic and/or English, within Egypt and in Egyptian pounds (EGP) only for now.',
              'Current prices (may change before order confirmation; the final price is confirmed with you on WhatsApp): digital edition 250 EGP, printed 15-page edition 490 EGP, printed 25-page edition 740 EGP. Add-ons and other products are priced on their pages.'] },
      { hAr: 'المسودة والموافقة قبل التنفيذ', hEn: 'Draft approval before production',
        bAr: ['قبل الطباعة أو التسليم الرقمي النهائي، بنبعتلك مسودة القصة لمراجعتها. لا نطبع إلا بعد موافقتك الواضحة على المسودة. الرسومات أعمال فنية مستوحاة من ملامح طفلك وليست نسخة فوتوغرافية مطابقة في كل صفحة، وتقدر تطلب تعديلات معقولة على المسودة قبل الموافقة النهائية.'],
        bEn: ['Before printing or final digital delivery, we send you the story draft for review. We do not print without your clear approval of the draft. Illustrations are artwork inspired by your child\'s features, not a photographic copy on every page, and you may request reasonable tweaks before final approval.'] },
      { hAr: 'الدفع', hEn: 'Payment',
        bAr: ['الدفع الحالي داخل مصر تحويل يدوي عبر إنستاباي أو فودافون كاش، ويُؤكَّد الاستلام معاك على واتساب. لا يوجد دفع بالكروت حالياً. للنسخ المطبوعة قد نطلب عربوناً (عادة 50%) لحجز الإنتاج والطباعة، والباقي عند تأكيد الطباعة أو الاستلام حسب الاتفاق على واتساب.'],
        bEn: ['Payment in Egypt is currently a manual InstaPay or Vodafone Cash transfer, confirmed with you on WhatsApp. Card payment is not available yet. For printed editions we may ask for a deposit (usually 50%) to reserve production and printing, with the balance at print confirmation or delivery as agreed on WhatsApp.'] },
      { hAr: 'المنتجات (Merch) والمعاينة', hEn: 'Merch products and preview',
        bAr: ['منتجات بابل فيرس المعروضة في المتجر في مرحلة معاينة/إطلاق؛ التوفر والسعر النهائي وموعد الشحن تُؤكَّد معاك على واتساب قبل الدفع. الصور توضيحية وقد تختلف درجات الألوان قليلاً عن المنتج الفعلي.'],
        bEn: ['Merch shown in the store is in preview/launch phase; availability, final price, and shipping timing are confirmed with you on WhatsApp before payment. Photos are illustrative and colours may vary slightly from the actual product.'] },
      { hAr: 'المحتوى والملكية', hEn: 'Content and ownership',
        bAr: ['نصوص ورسومات القصص وشخصية Bub وعلامة بابل فيرس ملك لبابل فيرس. نسختك من القصة للاستخدام الشخصي والعائلي، ولا يجوز إعادة بيعها أو نشرها تجارياً بدون إذن كتابي. أنت مسؤول عن صحة البيانات والصور اللي بتقدمها وعن حقك في استخدامها.'],
        bEn: ['Story text and artwork, the Bub character, and the Bubbleverse brand belong to Bubbleverse. Your copy is for personal/family use and may not be resold or commercially published without written permission. You are responsible for the accuracy of the data and photos you provide and your right to use them.'] },
      { hAr: 'حدود المسؤولية والتعديلات', hEn: 'Liability and changes',
        bAr: ['بنبذل جهدنا لتقديم خدمة دقيقة، لكن المواعيد المعلنة تقديرية ما لم نؤكدها كتابياً على واتساب. قد نحدّث الشروط دي، والنسخة المنشورة هنا هي السارية على الطلبات الجديدة.'],
        bEn: ['We work to provide an accurate service, but published timings are estimates unless confirmed in writing on WhatsApp. We may update these terms; the version published here applies to new orders.'] },
    ],
  },
  refund: {
    titleAr: 'سياسة الإلغاء والاسترداد', titleEn: 'Cancellation & Refund Policy',
    introAr: 'لأن كل قصة بتتعمل مخصوص لطفلك، سياسة الإلغاء مرتبطة بمرحلة التنفيذ. بنوضحها هنا بصراحة.',
    introEn: 'Because every story is made specially for your child, cancellation depends on the production stage. Here it is, plainly.',
    sections: [
      { hAr: 'الإلغاء قبل بدء الإنتاج', hEn: 'Cancelling before production starts',
        bAr: ['لو طلبت الإلغاء قبل ما نبدأ إعداد/رسم قصتك وقبل إرسال المسودة، بنرد لك أي مبلغ مدفوع (بما فيه العربون) بالكامل بنفس وسيلة الدفع أو وسيلة متفق عليها، خلال مدة معقولة بنأكدها معاك على واتساب.'],
        bEn: ['If you cancel before we start preparing/illustrating your story and before the draft is sent, we refund everything paid (including any deposit) in full via the same or an agreed method, within a reasonable time confirmed on WhatsApp.'] },
      { hAr: 'بعد إرسال المسودة وقبل الموافقة على الطباعة', hEn: 'After the draft is sent, before print approval',
        bAr: ['لو وصلتك المسودة ولسه ما وافقتش على الطباعة، تقدر تطلب تعديلات، أو تلغي. في حالة الإلغاء في المرحلة دي قد نحتفظ بجزء من العربون مقابل عمل الإعداد والرسم اللي تم فعلاً، وبنوضح لك المبلغ قبل أي خصم. النسخة الرقمية اللي تم تسليمها نهائياً بعد موافقتك لا تُسترد قيمتها إلا في حالة خطأ من عندنا.'],
        bEn: ['Once you receive the draft and before you approve printing, you may request tweaks or cancel. If you cancel at this stage we may retain part of the deposit for preparation/illustration work already done, and we will tell you the amount before deducting anything. A digital edition finally delivered after your approval is non-refundable except for our error.'] },
      { hAr: 'بعد الموافقة على الطباعة أو الشحن', hEn: 'After print approval or shipping',
        bAr: ['بعد موافقتك النهائية على المسودة وبدء الطباعة، الكتاب المخصص لا يمكن إعادة بيعه لعميل آخر، فلا يمكن إلغاء الطلب أو استرداد قيمته، باستثناء: عيب طباعة واضح، أو خطأ من عندنا مخالف للمسودة المعتمدة، أو تلف أثناء الشحن — في الحالات دي بنعيد الطباعة أو نرد القيمة حسب الحالة وبعد مراجعة صور توضح المشكلة.'],
        bEn: ['After your final draft approval and print start, a personalized book cannot be resold, so the order cannot be cancelled or refunded — except for a clear print defect, our error versus the approved draft, or shipping damage. In those cases we reprint or refund depending on the case, after reviewing photos showing the problem.'] },
      { hAr: 'منتجات المتجر (Merch)', hEn: 'Merch products',
        bAr: ['منتجات المتجر في مرحلة معاينة/إطلاق والتوفر يُؤكَّد على واتساب قبل الدفع. لو وصلك منتج تالف أو مختلف جوهرياً عن المؤكد معاك، تواصل معانا على واتساب خلال 7 أيام من الاستلام لترتيب الاستبدال أو الاسترداد حسب الحالة.'],
        bEn: ['Merch is in preview/launch phase and availability is confirmed on WhatsApp before payment. If an item arrives damaged or materially different from what was confirmed, contact us on WhatsApp within 7 days of delivery to arrange replacement or refund as appropriate.'] },
      { hAr: 'إزاي تطلب الإلغاء أو الاسترداد', hEn: 'How to request cancellation or a refund',
        bAr: [`ابعت لنا على واتساب ${WHATSAPP_DISPLAY} برقم/مرجع الطلب وسبب الطلب، وهنرد عليك بالخطوات والمبلغ والمدة المتوقعة.`],
        bEn: [`Message us on WhatsApp ${WHATSAPP_DISPLAY} with your order reference and reason, and we will reply with the steps, amount, and expected timing.`] },
    ],
  },
  shipping: {
    titleAr: 'سياسة الشحن والتسليم', titleEn: 'Shipping & Delivery Policy',
    introAr: 'حالياً بنسلّم داخل مصر فقط، وبالجنيه المصري. المواعيد التالية تقديرية وبنأكد الموعد النهائي معاك على واتساب.',
    introEn: 'We currently deliver within Egypt only, in EGP. Timings below are estimates; the final timing is confirmed with you on WhatsApp.',
    sections: [
      { hAr: 'النسخة الرقمية', hEn: 'Digital edition',
        bAr: ['النسخة الرقمية (250 جنيه) تُسلَّم إلكترونياً عادةً خلال 1–2 يوم عمل بعد موافقتك على المسودة وإتمام الدفع/التأكيد. ده موعد تقديري مش وعد ملزم.'],
        bEn: ['The digital edition (250 EGP) is delivered electronically, usually within 1–2 business days after draft approval and payment/confirmation. This is an estimate, not a binding promise.'] },
      { hAr: 'النسخة المطبوعة', hEn: 'Printed edition',
        bAr: ['النسخة المطبوعة (490 جنيه لـ15 صفحة / 740 جنيه لـ25 صفحة) تقديرياً 3–5 أيام عمل داخل مصر بعد موافقتك النهائية على المسودة وبدء الطباعة. الموعد الفعلي قد يختلف حسب المحافظة وضغط الطباعة وشركة الشحن، وبنأكده معاك على واتساب قبل التنفيذ.'],
        bEn: ['The printed edition (490 EGP for 15 pages / 740 EGP for 25 pages) is estimated at 3–5 business days within Egypt after your final draft approval and print start. Actual timing can vary by governorate, print load, and courier, and is confirmed with you on WhatsApp before production.'] },
      { hAr: 'رسوم الشحن والعروض', hEn: 'Shipping fees and offers',
        bAr: ['رسوم الشحن — إن وجدت — وأي عرض شحن مجاني ساري على طلبك، بيظهروا في ملخص الطلب وبنأكدهم معاك على واتساب قبل الدفع النهائي. لا توجد رسوم مخفية تُضاف بعد التأكيد.'],
        bEn: ['Any shipping fee, and any free-shipping offer applying to your order, appears in the order summary and is confirmed with you on WhatsApp before final payment. No hidden fees are added after confirmation.'] },
      { hAr: 'العنوان والاستلام والتلف', hEn: 'Address, delivery, and damage',
        bAr: ['من فضلك اتأكد من صحة رقم الهاتف والعنوان. لو تعذر التسليم بسبب بيانات غير صحيحة أو عدم الرد المتكرر، قد تتحمل تكلفة إعادة الشحن. لو وصلك الطلب تالفاً، صوّره وتواصل معانا على واتساب في أقرب وقت لترتيب الحل.'],
        bEn: ['Please make sure your phone number and address are correct. If delivery fails due to incorrect details or repeated non-response, re-shipping costs may apply. If your order arrives damaged, photograph it and contact us on WhatsApp as soon as possible so we can arrange a solution.'] },
    ],
  },
  contact: {
    titleAr: 'تواصل معانا', titleEn: 'Contact Us',
    introAr: 'أسرع وسيلة للتواصل مع بابل فيرس حالياً هي واتساب — لتأكيد الطلبات، مراجعة المسودات، والاستفسارات.',
    introEn: 'The fastest way to reach Bubbleverse right now is WhatsApp — for order confirmation, draft review, and questions.',
    sections: [
      { hAr: 'واتساب (الوسيلة الرسمية حالياً)', hEn: 'WhatsApp (official channel for now)',
        bAr: [`رقمنا المؤقت الرسمي: ${WHATSAPP_DISPLAY}. اضغط زر واتساب تحت وابعتلنا رسالتك، ولو عندك طلب اذكر مرجع الطلب.`,
             'لا يوجد بريد إلكتروني رسمي حالياً، فمش هنطلب منك تتواصل على أي بريد. لو أطلقنا بريداً رسمياً هنعلنه هنا.'],
        bEn: [`Our temporary official number: ${WHATSAPP_DISPLAY}. Tap the WhatsApp button below and send your message; include your order reference if you have one.`,
              'There is no official email yet, so we will not ask you to contact any email address. If we launch one, we will announce it here.'] },
      { hAr: 'إيه اللي نقدر نساعدك فيه؟', hEn: 'What can we help with?',
        bAr: ['تأكيد طلب جديد والدفع اليدوي (إنستاباي/فودافون كاش)، مراجعة مسودة قصة وطلب تعديلات، الاستفسار عن موعد تسليم تقديري، توفر منتجات المتجر، والإلغاء أو الاسترداد حسب سياساتنا.'],
        bEn: ['Confirming a new order and manual payment (InstaPay/Vodafone Cash), reviewing a story draft and requesting tweaks, asking about estimated delivery timing, merch availability, and cancellations or refunds under our policies.'] },
    ],
  },
};

function PolicyPage({ id }: { id: keyof typeof PAGES }) {
  const { language, isRTL } = useLanguage();
  const isAr = language === 'ar';
  const page = PAGES[id];
  usePageMeta(
    isAr ? `${page.titleAr} | بابل فيرس` : `${page.titleEn} | Bubbleverse`,
    isAr ? page.introAr : page.introEn,
  );
  const links: Array<[string, string, string]> = [
    ['/privacy', 'الخصوصية', 'Privacy'], ['/terms', 'الشروط والأحكام', 'Terms'],
    ['/refund', 'الإلغاء والاسترداد', 'Refunds'], ['/shipping', 'الشحن والتسليم', 'Shipping'],
    ['/contact', 'تواصل معانا', 'Contact'],
  ];
  return (
    <div className={`relative min-h-screen overflow-x-hidden bg-background text-foreground flex flex-col ${isRTL ? 'rtl' : ''}`}>
      <ImmersiveBackground />
      <Header />
      <main className="relative z-10 flex-1 px-4 sm:px-6 pt-28 pb-16 sm:pt-32">
        <article className="bv-container max-w-3xl mx-auto glass-card rounded-3xl border border-white/12 p-5 sm:p-8 space-y-6 text-start">
          <header className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold font-editorial text-white text-balance">
              {isAr ? page.titleAr : page.titleEn}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{isAr ? page.introAr : page.introEn}</p>
            <p className="text-xs text-slate-400">{isAr ? UPDATED_AR : UPDATED_EN}</p>
          </header>
          {page.sections.map((s) => (
            <section key={s.hEn} className="space-y-2">
              <h2 className="text-lg sm:text-xl font-bold font-editorial text-white">{isAr ? s.hAr : s.hEn}</h2>
              {(isAr ? s.bAr : s.bEn).map((p) => (
                <p key={p.slice(0, 32)} className="text-sm sm:text-base text-slate-300 leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
          <a
            href={WHATSAPP_LINK}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-emerald-500/90 hover:bg-emerald-400 text-slate-950 text-sm sm:text-base font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{isAr ? `كلمنا على واتساب ${WHATSAPP_DISPLAY}` : `Message us on WhatsApp ${WHATSAPP_DISPLAY}`}</span>
          </a>
          <nav aria-label={isAr ? 'صفحات السياسات' : 'Policy pages'} className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
            {links.map(([to, ar, en]) => (
              <Link key={to} to={to} className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-full border border-white/15 bg-slate-950/60 text-xs sm:text-sm text-slate-200 hover:text-primary hover:border-primary/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80">
                {isAr ? ar : en}
              </Link>
            ))}
          </nav>
        </article>
      </main>
      <Footer />
    </div>
  );
}

export const PrivacyPage = () => <PolicyPage id="privacy" />;
export const TermsPage = () => <PolicyPage id="terms" />;
export const RefundPage = () => <PolicyPage id="refund" />;
export const ShippingPage = () => <PolicyPage id="shipping" />;
export const ContactPage = () => <PolicyPage id="contact" />;
export default PolicyPage;
