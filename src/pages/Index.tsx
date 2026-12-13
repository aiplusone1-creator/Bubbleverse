import { useSearchParams } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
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
import { mergeHomepageContent, type HomepageContent } from '@/features/siteContent/homepageContent';

/** Editor live-preview bridge: only active for admins with ?preview=draft.
 * The admin editor (same origin) posts draft content + highlight requests;
 * clicking a section here tells the editor which section to open. */
const PREVIEW_LABELS: Record<string, string> = {
  banner: 'الشريط الإعلاني', hero: 'الهيرو — أول شاشة', transformation: 'قسم التحوّل (قبل / بعد)',
  stories: 'مكتبة القصص', features: 'إزاي بتعمل قصتك + الضمان', warm: 'لحظة القراءة الدافئة',
  reviews: 'آراء الأهالي + الدعوة الختامية', faq: 'الخصوصية والأسئلة الشائعة',
};

function PreviewSection({ id, active, enabled, children }: {
  id: string; active: boolean; enabled: boolean; children: ReactNode;
}) {
  if (!enabled) return <>{children}</>;
  return (
    <div
      data-bv-section={id}
      data-bv-label={PREVIEW_LABELS[id] ?? id}
      className={active ? 'bv-preview-highlight' : undefined}
      onClickCapture={(e) => {
        e.preventDefault();
        e.stopPropagation();
        window.parent.postMessage({ type: 'bv-preview-select', section: id }, window.location.origin);
      }}
    >
      {children}
    </div>
  );
}
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const [params, setParams] = useSearchParams();
  const [showWizard, setShowWizard] = useState(params.get('inquiry') === 'resume');
  const { showMascot, setShowMascot } = useMascotVisibility();
  const { isRTL, language } = useLanguage();
  usePageMeta(language === 'ar' ? 'بابل فيرس — قصص أطفال مصورة مخصصة لطفلك' : 'Bubbleverse — Personalized Illustrated Children\'s Stories', language === 'ar' ? 'قصة مصورة مخصصة باسم طفلك وبطل مستوحى من ملامحه: رقمية 250 جنيه، مطبوعة 490/740 جنيه. مراجعة مسودة قبل الطباعة وتوصيل داخل مصر.' : 'A personalized illustrated storybook starring your child: digital 250 EGP, printed 490/740 EGP. Draft approval before printing, delivery within Egypt.');
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { isAdmin } = useAuth();
  // Latch preview mode once admin is confirmed so a transient auth
  // revalidation cannot tear down the editor bridge and reload the preview.
  const [previewArmed, setPreviewArmed] = useState(false);
  useEffect(() => {
    if (params.get('preview') === 'draft' && isAdmin) setPreviewArmed(true);
  }, [params, isAdmin]);
  const previewMode = params.get('preview') === 'draft' && (isAdmin || previewArmed);
  const fetchedContent = useHomepageContent(previewMode);
  const [liveContent, setLiveContent] = useState<HomepageContent | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const content = liveContent ?? fetchedContent;

  useEffect(() => {
    if (!previewMode) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; content?: unknown; section?: string };
      if (data?.type === 'bv-preview-content' && data.content) {
        setLiveContent(mergeHomepageContent(data.content));
      } else if (data?.type === 'bv-preview-highlight') {
        setHighlight(data.section ?? null);
        if (data.section) {
          document.querySelector(`[data-bv-section="${data.section}"]`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: 'bv-preview-ready' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, [previewMode]);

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
      {previewMode && (
        <style>{`
          .bv-preview-highlight { position: relative; outline: 3px solid #f5c542; outline-offset: -3px; }
          .bv-preview-highlight::before {
            content: attr(data-bv-label); position: absolute; top: 10px; inset-inline-start: 10px; z-index: 60;
            background: #f5c542; color: #1a1205; font-weight: 800; font-size: 13px;
            padding: 4px 12px; border-radius: 999px; pointer-events: none;
            box-shadow: 0 4px 18px rgba(0,0,0,.45);
          }
          [data-bv-section] { cursor: pointer; }
        `}</style>
      )}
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
              <PreviewSection id="banner" enabled={previewMode} active={highlight === 'banner'}>
                {content.banner.enabled && content.banner.text.ar ? (
                  <a href={content.banner.link || '#'} className="relative z-20 block bg-gradient-to-r from-cyan-500/25 via-purple-500/25 to-pink-500/25 border-b border-white/10 px-4 py-2.5 text-center text-sm font-semibold text-cyan-100">
                    {language === 'ar' ? content.banner.text.ar : content.banner.text.en}
                  </a>
                ) : previewMode ? (
                  <div className="relative z-20 border-b border-dashed border-amber-300/50 bg-amber-400/10 px-4 py-2.5 text-center text-sm font-semibold text-amber-100">
                    الشريط الإعلاني مخفي دلوقتي — فعّله من المحرر عشان يظهر هنا
                  </div>
                ) : null}
              </PreviewSection>
              <PreviewSection id="hero" enabled={previewMode} active={highlight === 'hero'}>
                <HeroSection onStartCreating={openWizard} content={content} />
              </PreviewSection>

              <Suspense fallback={<div aria-hidden="true" className="min-h-[40vh]" />}>
              {/* 2. Before / After Real Photo -> Storybook Hero */}
              <PreviewSection id="transformation" enabled={previewMode} active={highlight === 'transformation'}>
              <CharacterControlShowcase config={content.showcase} heading={content.transformation} />
              </PreviewSection>

              {/* 3. Featured Stories by Age / Gender + Career Adventures */}
              <PreviewSection id="stories" enabled={previewMode} active={highlight === 'stories'}>
              <StoriesByAgeGender content={content.stories} />
              </PreviewSection>

              {/* 4. How It Works (3 Steps) + 100% Draft Review Guarantee */}
              <PreviewSection id="features" enabled={previewMode} active={highlight === 'features'}>
              <FeatureCards content={content.features} />
              </PreviewSection>

              {/* 5. Warm light moment: reading the story together */}
              <PreviewSection id="warm" enabled={previewMode} active={highlight === 'warm'}>
              <WarmReadingSection content={content.warm} />
              </PreviewSection>

              {/* 6. Parent Testimonials + Closing Conversion CTA */}
              <PreviewSection id="reviews" enabled={previewMode} active={highlight === 'reviews'}>
              <CustomerReviewsSection onStartCreating={openWizard} config={content.showcase} closing={content.reviewsClosing} heading={content.reviewsHeading} />
              </PreviewSection>

              {/* 7. Child Photo Privacy & FAQ */}
              <PreviewSection id="faq" enabled={previewMode} active={highlight === 'faq'}>
              <PrivacyAndFaqSection content={content.faq} />
              </PreviewSection>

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
