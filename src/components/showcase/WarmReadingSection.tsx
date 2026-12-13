import { motion, useReducedMotion } from 'framer-motion';
import { BookHeart, MoonStar, Sparkles } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { DEFAULT_HOMEPAGE_CONTENT, pick, type HomepageContent } from '@/features/siteContent/homepageContent';

/**
 * Warm, light section that breaks the all-dark homepage rhythm and shows
 * the moment the product is really for: a parent reading the story with
 * their child. Copy stays bilingual; pricing elsewhere is EGP only.
 */
const WarmReadingSection = ({ content = DEFAULT_HOMEPAGE_CONTENT.warm }: { content?: HomepageContent['warm'] }) => {
  const { language, isRTL } = useLanguage();
  const isAr = language === 'ar';
  const shouldReduceMotion = Boolean(useReducedMotion());

  const pointIcons = [BookHeart, MoonStar, Sparkles];
  const points = content.points.map((point, i) => ({
    icon: pointIcons[i] ?? Sparkles, title: pick(point.title, isAr), body: pick(point.body, isAr),
  }));

  return (
    <section
      className={`relative px-4 py-16 sm:py-24 ${isRTL ? 'rtl' : ''}`}
      aria-label={isAr ? 'لحظة القراءة مع طفلك' : 'Reading with your child'}
    >
      <div className="bv-container">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 text-slate-900 shadow-[0_24px_70px_rgba(251,191,36,0.18)] ring-1 ring-amber-200/70">
          <div className="grid grid-cols-1 items-center gap-0 lg:grid-cols-2">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.04 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.7, ease: [0.23, 1, 0.32, 1] }}
              className="relative h-72 sm:h-96 lg:h-full lg:min-h-[30rem]"
            >
              <img
                src={content.image}
                alt={pick(content.imageAlt, isAr)}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-amber-100/30 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-orange-50/40"
              />
            </motion.div>

            <div className="space-y-6 p-7 sm:p-10 lg:p-12">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-3"
              >
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-700">
                  {pick(content.eyebrow, isAr)}
                </p>
                <h2 className="font-editorial text-3xl font-extrabold leading-tight text-balance sm:text-4xl">
                  {pick(content.title, isAr)}
                </h2>
                <p className="leading-relaxed text-slate-700">
                  {pick(content.body, isAr)}
                </p>
              </motion.div>

              <ul className="space-y-4">
                {points.map((point, index) => (
                  <motion.li
                    key={point.title}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.45,
                      delay: shouldReduceMotion ? 0 : index * 0.08,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                    className="flex items-start gap-3.5"
                  >
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-amber-200/80">
                      <point.icon className="h-5 w-5 text-amber-600" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-bold">{point.title}</span>
                      <span className="block text-sm leading-relaxed text-slate-600">
                        {point.body}
                      </span>
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WarmReadingSection;
