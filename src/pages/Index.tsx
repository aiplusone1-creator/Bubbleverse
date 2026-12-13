import { useSearchParams } from 'react-router-dom';
import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import ImmersiveBackground from '../components/ImmersiveBackground';
import InteractiveBub from '../components/InteractiveBub';
import HeroSection from '../components/HeroSection';
const CharacterControlShowcase = lazy(() => import('../components/showcase/CharacterControlShowcase'));
const StoriesByAgeGender = lazy(() => import('../components/showcase/StoriesByAgeGender'));
const FeatureCards = lazy(() => import('../components/FeatureCards'));
const CustomerReviewsSection = lazy(() => import('../components/showcase/CustomerReviewsSection'));
const WarmReadingSection = lazy(() => import('../components/showcase/WarmReadingSection'));
const PrivacyAndFaqSection = lazy(() => import('../components/showcase/PrivacyAndFaqSection'));
import Footer from '../components/Footer';
const StoryWizard = lazy(() => import('../components/StoryWizard'));
import { useMascotVisibility } from '@/hooks/useMascotVisibility';
import { useLanguage } from '@/hooks/useLanguage';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useHomepageContent } from '@/features/siteContent/siteContentService';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const [params, setParams] = useSearchParams();
  const [showWizard, setShowWizard] = useState(params.get('inquiry') === 'resume');
  const { showMascot, setShowMascot } = useMascotVisibility();
  const { isRTL, language } = useLanguage();
  usePageMeta(language === 'ar' ? 'بابل فيرس — قصص أطفال مصورة مخصصة لطفلك' : 'Bubbleverse — Personalized Illustrated Children\'s Stories', language === 'ar' ? 'قصة مصورة مخصصة باسم طفلك وبطل مستوحى من ملامحه: رقمية 250 جنيه، مطبوعة 490/740 جنيه. مراجعة مسودة قبل الطباعة وتوصيل داخل مصر.' : 'A personalized illustrated storybook starring your child: digital 250 EGP, printed 490/740 EGP. Draft approval before printing, delivery within Egypt.');
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { isAdmin } = useAuth();
  const content = useHomepageContent(params.get('preview') === 'draft' && isAdmin);

  const openWizard = () => {
    setShowWizard(true);
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  };

  const closeWizard = () => {
    setShowWizard(false);
    if (params.has('inquiry')) {
      params.delete('inquiry');
      setParams(params, { replace: true });
    }
  };

  const slideOffset = shouldReduceMotion ? 0 : isRTL ? -48 : 48;
  const viewTransition = shouldReduceMotion
    ? { duration: 0.01 }
    : { duration: 0.28, ease: [0.23, 1, 0.32, 1] as const };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ImmersiveBackground />
      {showMascot && <InteractiveBub />}

      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {!showWizard ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -slideOffset }}
              transition={viewTransition}
            >
              {/* 1. Hero Funnel */}
              {content.banner.enabled && content.banner.text.ar && (
                <a href={content.banner.link || '#'} className="relative z-20 block bg-gradient-to-r from-cyan-500/25 via-purple-500/25 to-pink-500/25 border-b border-white/10 px-4 py-2.5 text-center text-sm font-semibold text-cyan-100">
                  {language === 'ar' ? content.banner.text.ar : content.banner.text.en}
                </a>
              )}
              <HeroSection onStartCreating={openWizard} content={content} />

              <Suspense fallback={<div aria-hidden="true" className="min-h-[40vh]" />}>
              {/* 2. Before / After Real Photo -> Storybook Hero */}
              <CharacterControlShowcase config={content.showcase} heading={content.transformation} />

              {/* 3. Featured Stories by Age / Gender + Career Adventures */}
              <StoriesByAgeGender content={content.stories} />

              {/* 4. How It Works (3 Steps) + 100% Draft Review Guarantee */}
              <FeatureCards content={content.features} />

              {/* 5. Warm light moment: reading the story together */}
              <WarmReadingSection content={content.warm} />

              {/* 6. Parent Testimonials + Closing Conversion CTA */}
              <CustomerReviewsSection onStartCreating={openWizard} config={content.showcase} closing={content.reviewsClosing} heading={content.reviewsHeading} />

              {/* 7. Child Photo Privacy & FAQ */}
              <PrivacyAndFaqSection content={content.faq} />

              </Suspense>

              <Footer showMascot={showMascot} onToggleMascot={setShowMascot} />
            </motion.div>
          ) : (
            <motion.div
              key="wizard"
              initial={{ opacity: 0, x: slideOffset }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: slideOffset }}
              transition={viewTransition}
            >
              <Suspense fallback={<div role="status" aria-live="polite" className="min-h-[60vh] grid place-items-center text-sm text-slate-300">جاري التحميل… · Loading…</div>}>
                <StoryWizard onBack={closeWizard} />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Index;
