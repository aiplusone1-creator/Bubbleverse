import { motion, useReducedMotion } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  Trash2,
  EyeOff,
  Sparkles,
  Truck,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useLanguage } from '@/hooks/useLanguage';
import { DEFAULT_HOMEPAGE_CONTENT, pick, type HomepageContent } from '@/features/siteContent/homepageContent';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;


const PILLAR_STYLES = [
  { icon: EyeOff, accentClass: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300' },
  { icon: Lock, accentClass: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300' },
  { icon: Trash2, accentClass: 'bg-purple-500/15 border-purple-400/35 text-purple-300' },
  { icon: CheckCircle2, accentClass: 'bg-pink-500/15 border-pink-400/35 text-pink-300' },
];

const FAQ_ICONS = [ShieldCheck, Sparkles, Truck, Lock, CheckCircle2, HelpCircle];

export default function PrivacyAndFaqSection({ content = DEFAULT_HOMEPAGE_CONTENT.faq }: { content?: HomepageContent['faq'] }) {
  const { language, isRTL } = useLanguage();
  const isAr = language === 'ar';
  const shouldReduceMotion = Boolean(useReducedMotion());

  const sectionReveal = shouldReduceMotion
    ? { initial: { opacity: 1 }, whileInView: { opacity: 1 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: EASE_OUT },
      };

  return (
    <section
      id="privacy-faq"
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-labelledby="privacy-shield-heading"
      className={`py-20 sm:py-28 px-4 sm:px-6 relative ${isRTL ? 'rtl' : ''}`}
    >
      <div className="bv-container space-y-14 sm:space-y-16">
        {/* Top Banner Card: Child Photo Privacy */}
        <motion.div
          initial={sectionReveal.initial}
          whileInView={sectionReveal.whileInView}
          viewport={{ once: true, amount: 0.2 }}
          transition={sectionReveal.transition}
          className="relative glass-card rounded-3xl p-5 sm:p-7 lg:p-9 xl:p-12 border-emerald-400/25 overflow-hidden"
        >
          {/* Soft ambient Midnight Magic emerald/cyan halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[34rem] h-[16rem] rounded-full bg-gradient-to-r from-emerald-500/18 via-cyan-500/16 to-purple-500/16 blur-3xl"
          />

          <div className="relative z-10 space-y-8 sm:space-y-10">
            {/* Privacy Shield Header */}
            <div className="text-center max-w-4xl mx-auto space-y-4">
              <div className="inline-flex items-center justify-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-emerald-200">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-semibold">
                  {pick(content.privacyEyebrow, isAr)}
                </span>
              </div>

              <h2
                id="privacy-shield-heading"
                className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-editorial leading-tight text-white text-balance"
              >
                {pick(content.privacyTitle.before, isAr)}{' '}<span className="font-numeric text-magical" dir="ltr">{pick(content.privacyTitle.accent, isAr)}</span>{' '}{pick(content.privacyTitle.after, isAr)}
              </h2>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
                {pick(content.privacyBody, isAr)}
              </p>
            </div>

            {/* 4 Verifiable Privacy Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6">
              {content.pillars.map((pillar, index) => {
                const style = PILLAR_STYLES[index % PILLAR_STYLES.length];
                const Icon = style.icon;
                return (
                  <motion.div
                    key={pillar.id}
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: 0.4, delay: index * 0.06, ease: EASE_OUT }
                    }
                    className="glass-card-inner rounded-2xl p-4 xl:p-5 flex flex-col gap-3 xl:gap-3.5 text-start border-white/10 bg-slate-950/55"
                  >
                    <div
                      className={`w-10 h-10 xl:w-11 xl:h-11 rounded-2xl border flex items-center justify-center shrink-0 ${style.accentClass}`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-sm lg:text-base xl:text-lg font-bold font-editorial text-white leading-snug">
                        {pick(pillar.title, isAr)}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {pick(pillar.body, isAr)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Artisan Character-Sheet Quality & Fast Regional Delivery Promise Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 xl:gap-6 pt-2 border-t border-white/10">
              <div className="flex items-start gap-3.5 rounded-2xl bg-slate-950/60 border border-cyan-400/20 p-4 sm:p-5 text-start">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-5 h-5 text-cyan-300" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold font-editorial text-white">
                    {isAr
                      ? 'لوحة شخصية مرجعية ومراجعة مسودة'
                      : 'Character Sheet + Draft Review'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {isAr ? (
                      <>
                        بنرسم بطلاً مستوحى من ملامح طفلك بلوحة مرجعية ومراجعة فنية عبر{' '}
                        <span className="font-numeric font-semibold text-cyan-200" dir="ltr">
                          15–25
                        </span>{' '}
                        صفحة، وبتراجع المسودة كاملة وتوافق عليها قبل الطباعة.
                      </>
                    ) : (
                      <>
                        Each book uses a character reference sheet inspired by your child and
                        art-direction checks across{' '}
                        <span className="font-numeric font-semibold text-cyan-200">15–25</span>{' '}
                        pages — and you approve the full draft before printing.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl bg-slate-950/60 border border-purple-400/20 p-4 sm:p-5 text-start">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-400/35 flex items-center justify-center shrink-0 mt-0.5">
                  <Truck className="w-5 h-5 text-purple-300" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold font-editorial text-white">
                    {isAr
                      ? 'توصيل داخل مصر — مواعيد تقديرية'
                      : 'Delivery in Egypt — Estimated Timing'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {isAr ? (
                      <>
                        تقديرياً طباعة وشحن محلي داخل مصر خلال{' '}
                        <span className="font-numeric font-semibold text-purple-200" dir="ltr">
                          3–5
                        </span>{' '}
أيام عمل بعد موافقتك على المسودة وبدء الطباعة — بنأكد الموعد على واتساب.
                      </>
                    ) : (
                      <>
                        Estimated local print &amp; courier delivery in Egypt in{' '}
                        <span className="font-numeric font-semibold text-purple-200">3–5</span>{' '}
business days after draft approval and print start — confirmed on WhatsApp.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Interactive Bilingual FAQ Accordion */}
        <motion.div
          initial={sectionReveal.initial}
          whileInView={sectionReveal.whileInView}
          viewport={{ once: true, amount: 0.15 }}
          transition={sectionReveal.transition}
          className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 xl:gap-14 items-start"
        >
          {/* Intro & Quick Reassurance Column */}
          <div className="lg:col-span-4 space-y-5 text-start lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2 text-cyan-300">
              <HelpCircle className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <span className="text-sm font-semibold text-cyan-200/95">
                {pick(content.eyebrow, isAr)}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl xl:text-4xl font-extrabold font-editorial leading-tight text-white text-balance">
              {pick(content.title.before, isAr)}{' '}<span className="text-magical">{pick(content.title.accent, isAr)}</span>
            </h3>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {pick(content.subtitle, isAr)}
            </p>

            <div className="glass-card-inner rounded-2xl p-4 sm:p-5 space-y-2.5 border-white/10 bg-slate-950/50">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-emerald-200 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  {pick(content.trustLines[0], isAr)}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-cyan-200 font-medium">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                <span>
                  {pick(content.trustLines[1], isAr)}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-purple-200 font-medium">
                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" aria-hidden="true" />
                <span>
                  {pick(content.trustLines[2], isAr)}
                </span>
              </div>
            </div>
          </div>

          {/* 6-Question Accessible Accordion Column */}
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              defaultValue="faq-privacy"
              className="space-y-3.5"
            >
              {content.items.map((item, itemIndex) => {
                const Icon = FAQ_ICONS[itemIndex % FAQ_ICONS.length];
                return (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                    className="glass-card rounded-2xl border border-white/12 px-4 sm:px-5 xl:px-6 transition-colors data-[state=open]:border-cyan-400/35"
                  >
                    <AccordionTrigger className="min-h-[56px] xl:min-h-[60px] py-3.5 sm:py-4 xl:py-5 gap-3 sm:gap-4 text-start hover:no-underline text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary rounded-xl [&>svg]:w-5 [&>svg]:h-5 [&>svg]:text-cyan-300">
                      <span className="flex items-center gap-3.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="w-9 h-9 rounded-xl bg-slate-950/70 border border-white/12 flex items-center justify-center shrink-0 text-cyan-300"
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="flex flex-col items-start gap-1 min-w-0">
                          <span className="text-xs sm:text-xs font-semibold text-cyan-300/90">
                            {pick(item.badge, isAr)}
                          </span>
                          <span className="text-sm sm:text-base font-bold font-editorial text-white leading-snug">
                            {pick(item.question, isAr)}
                          </span>
                        </span>
                      </span>
                    </AccordionTrigger>

                    <AccordionContent className="pb-5 pt-1 text-start">
                      <div className="pt-3 border-t border-white/10 text-sm sm:text-base text-slate-300 leading-relaxed">
                        {pick(item.answer, isAr)}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
