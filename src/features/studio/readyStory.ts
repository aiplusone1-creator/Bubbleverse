import type { StudioDraftRecord } from '@/lib/localStore';
import type { KdpBookProject } from '@/features/pdf/kdpCanvasRenderer';
import {
  buildFullStoryArc,
  createDefaultCharacterDna,
  createDefaultProductionChecklist,
  resolveThemeDna,
  THEME_PRESETS,
  type StoryThemeKey,
} from './stage2PromptEngine';

/**
 * Ready-story pipeline (trial, no external AI keys):
 * deterministic personalized text from the existing Stage-2 arc engine +
 * illustrations from the existing catalog/showcase art library +
 * print PDF through the existing KDP canvas renderer.
 * True AI likeness generation stays gated on GEMINI_API_KEY in Supabase
 * function secrets (later phase) — nothing here claims AI likeness.
 */

export interface ReadyStoryInput {
  childName: string;
  childAge: string;
  childGender: 'boy' | 'girl';
  theme: StoryThemeKey;
  language: 'ar' | 'en';
  pageCount: 15 | 25;
  /** Draft key: order id when linked to an order, else a manual key. */
  draftKey: string;
  orderReference?: string;
}

/** Existing library art (896–1024px). Honest effective resolution at
 * 8.5in trim is ~105–120 DPI: fine for digital + local print proof;
 * 300 DPI KDP art arrives with the AI generation phase. */
const ART_POOLS: Record<string, readonly string[]> = {
  space: [
    '/showcase/career/career-astronaut.webp',
    '/bubble-books/space.webp',
    '/showcase/zain-sample/cover.webp',
    '/showcase/zain-sample/scene-01.webp',
    '/showcase/zain-sample/scene-05.webp',
    '/showcase/zain-sample/scene-13.webp',
    '/bubble-books/hero-left.webp',
    '/bubble-books/hero-right.webp',
  ],
  dinosaurs: [
    '/catalog/dinosaur-valley.webp',
    '/catalog/jungle-adventure.webp',
    '/bubble-books/jungle.webp',
    '/showcase/career/career-engineer.webp',
    '/bubble-books/hero-left.webp',
    '/bubble-books/hero-right.webp',
  ],
  ocean: [
    '/showcase/zain-sample/scene-05.webp',
    '/showcase/zain-sample/cover.webp',
    '/catalog/jungle-adventure.webp',
    '/showcase/zain-sample/scene-01.webp',
    '/bubble-books/hero-right.webp',
    '/bubble-books/hero-left.webp',
  ],
  superhero: [
    '/catalog/superhero-academy.webp',
    '/bubble-books/hero-left.webp',
    '/bubble-books/hero-right.webp',
    '/showcase/character/likeness-pixar.webp',
    '/catalog/jungle-adventure.webp',
  ],
  bedtime: [
    '/catalog/bedtime-magic.webp',
    '/showcase/zain-sample/scene-13.webp',
    '/showcase/zain-sample/scene-01.webp',
    '/showcase/zain-sample/back.webp',
    '/bubble-books/hero-right.webp',
  ],
  animals: [
    '/catalog/jungle-adventure.webp',
    '/bubble-books/jungle.webp',
    '/catalog/dinosaur-valley.webp',
    '/bubble-books/hero-left.webp',
    '/showcase/character/likeness-pixar.webp',
  ],
};

const DEFAULT_POOL: readonly string[] = [
  '/showcase/zain-sample/cover.webp',
  '/showcase/zain-sample/scene-01.webp',
  '/catalog/bedtime-magic.webp',
  '/showcase/zain-sample/scene-05.webp',
  '/catalog/jungle-adventure.webp',
  '/showcase/zain-sample/scene-13.webp',
  '/bubble-books/hero-left.webp',
  '/bubble-books/hero-right.webp',
  '/showcase/character/likeness-pixar.webp',
  '/catalog/superhero-academy.webp',
];

export function readyStoryArtPool(theme: string): readonly string[] {
  return ART_POOLS[theme] ?? DEFAULT_POOL;
}

export function readyStoryTitle(input: ReadyStoryInput): string {
  const preset = THEME_PRESETS.find((p) => p.id === input.theme);
  const themeLabel = preset
    ? (input.language === 'ar' ? preset.labelAr : preset.labelEn).replace(/^[^\p{L}\p{N}]+\s*/u, '').replace(/\s*&.*$/, '').trim()
    : input.theme;
  return input.language === 'ar'
    ? `مغامرة ${input.childName} في ${themeLabel}`
    : `${input.childName}'s ${themeLabel} Adventure`;
}

export function buildReadyStoryDraft(input: ReadyStoryInput): StudioDraftRecord {
  const title = readyStoryTitle(input);
  const themeDna = resolveThemeDna(input.theme, input.childGender);
  const characterDna = createDefaultCharacterDna({
    childName: input.childName,
    childAge: input.childAge,
    childGender: input.childGender,
    storyTheme: input.theme,
    signatureOutfit: themeDna.signatureOutfit,
    signatureProp: themeDna.signatureProp,
    pose2Description: themeDna.pose2Description,
  });
  const pool = readyStoryArtPool(input.theme);
  const pages = buildFullStoryArc(characterDna, input.pageCount, input.language, title, 'nano_banana').map(
    (page, index) => ({
      pageNumber: page.pageNumber,
      text: page.text,
      imagePrompt: page.imagePrompt,
      imageUrl: pool[index % pool.length],
    }),
  );
  return {
    key: input.draftKey,
    orderReference: input.orderReference,
    childName: input.childName,
    storyTitle: title,
    storyLang: input.language,
    artStyle: characterDna.artStyle,
    pageCount: pages.length,
    pages,
    activePageIndex: 0,
    characterDna,
    promptEngine: 'nano_banana',
    checklist: createDefaultProductionChecklist({ photoApproved: false }),
    updatedAt: Date.now(),
  };
}

export function readyDraftToKdpProject(
  draft: StudioDraftRecord,
  childPhotoUrl: string | null = null,
): KdpBookProject {
  const isAr = draft.storyLang === 'ar';
  const hero = draft.childName;
  const cover = draft.pages[0]?.imageUrl || DEFAULT_POOL[0];
  return {
    title: draft.storyTitle,
    subtitle: isAr ? 'قصة مصوّرة مخصصة من بابل فيرس' : 'A personalized Bubbleverse storybook',
    childName: hero,
    direction: isAr ? 'rtl' : 'ltr',
    bleedEnabled: true,
    bindingType: 'paperback',
    paperStockId: 'kdp_premium_color',
    interiorTheme: 'cream_paper',
    defaultTemplate: 'split_spread',
    padToKdpMinimum: true,
    anatomy: {
      includeFrontCover: true,
      includeDedication: true,
      includeStoryPages: true,
      includeKeepsakeEnding: true,
      includeBackCover: true,
      includeBarcodeBox: true,
    },
    frontCoverImageUrl: cover,
    backCoverImageUrl: draft.pages[draft.pages.length - 1]?.imageUrl || cover,
    frontCoverBadge: isAr ? 'إصدار بابل فيرس الخاص' : 'BUBBLEVERSE EXCLUSIVE EDITION',
    dedicationTitle: isAr ? `إهداء خاص إلى البطل ${hero}` : `Dedicated with Love to ${hero}`,
    dedicationMessage: isAr
      ? `إلى بطلنا الرائع ${hero}، نهدي لك هذه المغامرة لتتذكر دائماً أن خيالك لا حدود له.`
      : `To our brave hero ${hero} — may every page remind you how limitless your imagination truly is.`,
    dedicationFrom: isAr ? 'بكل الحب، ماما وبابا' : 'With love, Mom & Dad',
    childPhotoUrl,
    keepsakeTitle: isAr ? 'النهاية السعيدة' : 'The End',
    keepsakeMessage: isAr
      ? `نحن فخورون بك دائماً يا ${hero}! إلى مغامرات أعظم في المستقبل.`
      : `We are so proud of you, ${hero}! Here is to many more magical adventures ahead.`,
    backCoverBlurb: isAr
      ? `صُمّمت هذه القصة خصيصاً للبطل ${hero} لتلهمه الشجاعة والفضول وتمنحه تجربة قراءة سحرية قبل النوم.`
      : `Created exclusively for ${hero} to spark wonder, courage, and unforgettable bedtime adventures.`,
    barcodeLabel: 'ISBN / KDP BARCODE ZONE',
    spineTitle: draft.storyTitle,
    storyPages: draft.pages.map((page) => ({
      id: `ready-page-${page.pageNumber}`,
      imageUrl: page.imageUrl,
      fileName: `scene-${page.pageNumber}.jpg`,
      text: page.text,
      layoutOverride: 'default' as const,
      overlayPosition: 'bottom' as const,
    })),
  };
}
