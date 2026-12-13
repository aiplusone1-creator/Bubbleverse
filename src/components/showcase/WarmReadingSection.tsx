import { motion, useReducedMotion } from 'framer-motion';
import { BookHeart, MoonStar, Sparkles } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

/**
 * Warm, light section that breaks the all-dark homepage rhythm and shows
 * the moment the product is really for: a parent reading the story with
 * their child. Copy stays bilingual; pricing elsewhere is EGP only.
 */
const WarmReadingSection = () => {
  const { language, isRTL } = useLanguage();
  const isAr = language === 'ar';
  const shouldReduceMotion = Boolean(useReducedMotion());

  const points = [
    {
      icon: BookHeart,
      title: isAr ? 'ذكرى بتفضل معاه' : 'A keepsake that lasts',
      body: isAr
        ? 'كتاب باسمه وملامحه، يرجعله وهو كبير ويفتكر إنه كان البطل.'
        : 'A book with their name and face, to rediscover years later as the hero.',
    },
    {
      icon: MoonStar,
      title: isAr ? 'حكاية قبل النوم' : 'A bedtime ritual',
      body: isAr
        ? 'قصة هادية ومبهجة تخلي وقت القراءة أحلى وقت في اليوم.'
        : 'A gentle, joyful story that makes reading time the best part of the day.',
    },
    {
      icon: Sparkles,
      title: isAr ? 'ثقة بتكبر معاه' : 'Confidence that grows',
      body: isAr
        ? 'لما الطفل يشوف نفسه بطل، بيصدق إنه يقدر يعمل أي حاجة.'
        : 'When a child sees themselves as the hero, they believe they can do anything.',
    },
  ];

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
                src="/showcase/reviews/review-seif.webp"
                alt={
                  isAr
                    ? 'أم مصرية تقرأ قصة مصوّرة مع ابنها والفقاعات تخرج من صفحات الكتاب'
                    : 'An Egyptian mother reading a personalized storybook with her son as bubbles float from the pages'
                }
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
                  {isAr ? 'اللحظة اللي بنعملها عشانها' : 'The moment we make it for'}
                </p>
                <h2 className="font-editorial text-3xl font-extrabold leading-tight text-balance sm:text-4xl">
                  {isAr
                    ? 'مش مجرد كتاب… دي اللحظة اللي عينيه هتلمع فيها'
                    : 'Not just a book — the moment their eyes light up'}
                </h2>
                <p className="leading-relaxed text-slate-700">
                  {isAr
                    ? 'أول ما يفتح الكتاب ويلاقي نفسه البطل، هتحس إن كل صفحة اتعملت عشانه هو بس. إحنا بنصمم الحكاية، وانت بتعيش اللحظة معاه.'
                    : 'The first time they open the book and find themselves as the hero, every page feels made only for them. We craft the story; you live the moment together.'}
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
