import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, FileDown, Loader2, Save, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  saveStudioDraft,
  type OrderRecord,
  type StudioDraftRecord,
} from '@/lib/localStore';
import { THEME_PRESETS, type StoryThemeKey } from '@/features/studio/stage2PromptEngine';
import { buildReadyStoryDraft, readyDraftToKdpProject } from '@/features/studio/readyStory';
import { exportLocalPrintSinglePdf, triggerBlobDownload } from '@/features/pdf/kdpCanvasRenderer';
import { expandBookInteriorSheets } from '@/features/pdf/kdpSpecs';

interface ReadyStoryPanelProps {
  isAr: boolean;
  orders: OrderRecord[];
}

/**
 * One-click ready story: input (order or manual) -> personalized text ->
 * library illustrations -> preview/edit -> print PDF download.
 * Trial mode: no AI likeness claim; art is from the existing library.
 */
export function ReadyStoryPanel({ isAr, orders }: ReadyStoryPanelProps) {
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState('');
  const [childName, setChildName] = useState(isAr ? 'ليان' : 'Layan');
  const [childAge, setChildAge] = useState('6');
  const [childGender, setChildGender] = useState<'boy' | 'girl'>('girl');
  const [theme, setTheme] = useState<StoryThemeKey>('space');
  const [language, setLanguage] = useState<'ar' | 'en'>(isAr ? 'ar' : 'en');
  const [pageCount, setPageCount] = useState<15 | 25>(15);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState<StudioDraftRecord | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0); // 0 = cover, 1..n scenes
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState('');

  const classicThemes = useMemo(
    () => THEME_PRESETS.filter((p) => ['space', 'dinosaurs', 'ocean', 'fantasy', 'superhero', 'animals', 'bedtime', 'graduation', 'bubble'].includes(p.id)),
    [],
  );

  const preflight = useMemo(() => {
    if (!draft) return null;
    const project = readyDraftToKdpProject(draft, photoUrl);
    return expandBookInteriorSheets({
      storyPages: project.storyPages,
      defaultTemplate: project.defaultTemplate,
      anatomy: project.anatomy,
      padToKdpMinimum: project.padToKdpMinimum,
    }).preflight;
  }, [draft, photoUrl]);

  const applyOrder = (id: string) => {
    setOrderId(id);
    const order = orders.find((o) => o.id === id);
    const item = order?.items.find((entry) => entry.itemType !== 'merch');
    if (!order || !item) return;
    if (item.childName) setChildName(item.childName);
    if (item.childAge) setChildAge(String(item.childAge));
    setChildGender(item.childGender === 'girl' ? 'girl' : 'boy');
    setLanguage(item.storyLanguage === 'en' ? 'en' : 'ar');
    setPageCount(item.pagesCount && item.pagesCount > 15 ? 25 : 15);
  };

  // Preselect from /admin/studio?order=<id> (اعمل القصة buttons) — also
  // accepts the older ?orderId= used by existing deep links.
  const preselectedRef = useRef(false);
  useEffect(() => {
    if (preselectedRef.current) return;
    const param = searchParams.get('order') ?? searchParams.get('orderId');
    if (!param) return;
    const match = orders.find((o) => o.id === param || o.reference === param);
    if (match) {
      preselectedRef.current = true;
      applyOrder(match.id);
    }
    // applyOrder is stable enough for this one-shot preselect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, searchParams]);

  const generate = () => {
    const name = childName.trim();
    if (!name) {
      toast.error(isAr ? 'اكتب اسم الطفل الأول' : 'Enter the child name first');
      return;
    }
    const order = orders.find((o) => o.id === orderId);
    const built = buildReadyStoryDraft({
      childName: name,
      childAge: childAge || '5',
      childGender,
      theme,
      language,
      pageCount,
      draftKey: order ? order.id : `ready-${name.toLowerCase().replace(/\s+/g, '-')}`,
      orderReference: order?.reference,
    });
    setDraft(built);
    setPreviewIndex(0);
    toast.success(
      isAr
        ? `القصة جاهزة: ${built.pages.length} مشهد برسومات المكتبة`
        : `Story ready: ${built.pages.length} illustrated scenes`,
    );
  };

  const editSceneText = (text: string) => {
    if (!draft || previewIndex === 0) return;
    setDraft({
      ...draft,
      pages: draft.pages.map((page, i) => (i === previewIndex - 1 ? { ...page, text } : page)),
    });
  };

  const save = () => {
    if (!draft) return;
    saveStudioDraft(draft);
    toast.success(isAr ? 'اتحفظت المسودة، وتقدر تفتحها في صانع PDF' : 'Draft saved — open it in the PDF Builder');
  };

  const exportPdf = async () => {
    if (!draft) return;
    setExporting(true);
    try {
      saveStudioDraft(draft);
      const project = readyDraftToKdpProject(draft, photoUrl);
      const blob = await exportLocalPrintSinglePdf(
        project,
        200,
        false,
        (done, total, label) => setProgress(`${label} (${done}/${total})`),
        draft.storyLang,
      );
      triggerBlobDownload(blob, `${draft.childName}-bubbleverse-story.pdf`);
      toast.success(isAr ? 'الـ PDF جاهز واتنزّل' : 'PDF ready and downloaded');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'PDF export failed');
    } finally {
      setExporting(false);
      setProgress('');
    }
  };

  const scene = draft && previewIndex > 0 ? draft.pages[previewIndex - 1] : null;
  const selectClass =
    'h-11 w-full rounded-xl bg-slate-950/75 border border-white/15 px-3 text-sm text-white';

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6 border-emerald-400/25 space-y-5" aria-label={isAr ? 'قصة جاهزة في خطوة واحدة' : 'Ready story in one step'}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-emerald-300" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold text-white font-editorial">
            {isAr ? 'قصة جاهزة في خطوة واحدة' : 'Ready Story in One Step'}
          </h2>
          <p className="text-sm text-slate-300">
            {isAr
              ? 'بيانات الطفل والموضوع، وبعدين توليد ومعاينة وتنزيل PDF جاهز للطباعة المحلية. الرسومات من مكتبة بابل فيرس الحالية، من غير ادعاء شبه AI.'
              : 'Child details + theme, then generate, preview, and download a local-print-ready PDF. Art is from the current Bubbleverse library — no AI likeness claim.'}
          </p>
        </div>
        <Badge className="bg-emerald-500/15 text-emerald-200 border border-emerald-400/35 rounded-full">
          {isAr ? 'وضع التجربة' : 'Trial mode'}
        </Badge>
      </div>

      <h3 className="text-base font-extrabold text-white flex items-center gap-2">
        <span className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-numeric flex items-center justify-center shrink-0">1</span>
        {isAr ? 'البيانات' : 'Details'}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="space-y-1 text-xs text-slate-200 sm:col-span-2">
          {isAr ? 'من طلب موجود (اختياري)' : 'From an existing order (optional)'}
          <select className={selectClass} value={orderId} onChange={(e) => applyOrder(e.target.value)}>
            <option value="">{isAr ? 'إدخال يدوي' : 'Manual input'}</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.reference} — {order.customerName}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs text-slate-200">
          {isAr ? 'اسم الطفل' : 'Child name'}
          <Input value={childName} onChange={(e) => setChildName(e.target.value)} className="h-11 bg-slate-950/75 border-white/15 text-white" />
        </label>
        <label className="space-y-1 text-xs text-slate-200">
          {isAr ? 'العمر' : 'Age'}
          <Input value={childAge} onChange={(e) => setChildAge(e.target.value)} inputMode="numeric" className="h-11 bg-slate-950/75 border-white/15 text-white" />
        </label>
        <label className="space-y-1 text-xs text-slate-200">
          {isAr ? 'النوع' : 'Gender'}
          <select className={selectClass} value={childGender} onChange={(e) => setChildGender(e.target.value as 'boy' | 'girl')}>
            <option value="girl">{isAr ? 'بنت' : 'Girl'}</option>
            <option value="boy">{isAr ? 'ولد' : 'Boy'}</option>
          </select>
        </label>
        <label className="space-y-1 text-xs text-slate-200">
          {isAr ? 'الموضوع' : 'Theme'}
          <select className={selectClass} value={theme} onChange={(e) => setTheme(e.target.value as StoryThemeKey)}>
            {classicThemes.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {isAr ? preset.labelAr : preset.labelEn}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs text-slate-200">
          {isAr ? 'لغة القصة' : 'Story language'}
          <select className={selectClass} value={language} onChange={(e) => setLanguage(e.target.value as 'ar' | 'en')}>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </label>
        <label className="space-y-1 text-xs text-slate-200">
          {isAr ? 'عدد المشاهد' : 'Scenes'}
          <select className={selectClass} value={pageCount} onChange={(e) => setPageCount(Number(e.target.value) as 15 | 25)}>
            <option value={15}>15</option>
            <option value={25}>25</option>
          </select>
        </label>
        <label className="space-y-1 text-xs text-slate-200 sm:col-span-2">
          {isAr ? 'صورة الطفل للإهداء (اختياري، بتفضل على الجهاز)' : 'Child photo for dedication (optional, stays on device)'}
          <Input
            type="file"
            accept="image/*"
            className="h-11 bg-slate-950/75 border-white/15 text-white"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPhotoUrl(file ? URL.createObjectURL(file) : null);
            }}
          />
        </label>
      </div>

      <Button type="button" onClick={generate} className="h-11 w-full sm:w-auto px-6 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold gap-2">
        <BookOpen className="w-5 h-5" aria-hidden="true" />
        {isAr ? 'ولّد القصة الجاهزة' : 'Generate Ready Story'}
      </Button>

      {draft && (
        <>
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-sm font-numeric flex items-center justify-center shrink-0">2</span>
          {isAr ? 'المعاينة والتعديل' : 'Preview & edit'}
          <span className="text-slate-400 font-normal text-sm">·</span>
          <span className="w-7 h-7 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-sm font-numeric flex items-center justify-center shrink-0">3</span>
          {isAr ? 'التصدير' : 'Export'}
        </h3>
        <div className="grid lg:grid-cols-2 gap-5 items-start">
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950">
              <img loading="lazy" decoding="async" onError={(e) => { if (!e.currentTarget.src.endsWith('/placeholder.svg')) e.currentTarget.src = '/placeholder.svg'; }}
                src={previewIndex === 0 ? draft.pages[0]?.imageUrl : scene?.imageUrl}
                alt={draft.storyTitle}
                className="w-full aspect-square object-cover"
              />
              {previewIndex === 0 && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 to-transparent p-5 pt-16 text-center">
                  <p className="text-2xl font-extrabold text-white font-editorial">{draft.storyTitle}</p>
                  <p className="text-sm text-cyan-200">{isAr ? `بطولة ${draft.childName}` : `Starring ${draft.childName}`}</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-3">
              <Button type="button" variant="outline" className="rounded-full min-h-11 px-4" disabled={previewIndex === 0} onClick={() => setPreviewIndex((i) => Math.max(0, i - 1))}>
                <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                {isAr ? 'السابق' : 'Prev'}
              </Button>
              <span className="text-sm text-slate-200 font-numeric">
                {previewIndex === 0
                  ? isAr ? 'الغلاف' : 'Cover'
                  : `${isAr ? 'مشهد' : 'Scene'} ${previewIndex} / ${draft.pages.length}`}
              </span>
              <Button type="button" variant="outline" className="rounded-full min-h-11 px-4" disabled={previewIndex >= draft.pages.length} onClick={() => setPreviewIndex((i) => Math.min(draft.pages.length, i + 1))}>
                {isAr ? 'التالي' : 'Next'}
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-white">{draft.storyTitle}</h3>
            {scene ? (
              <label className="block space-y-1 text-xs text-slate-200">
                {isAr ? 'نص المشهد (قابل للتعديل)' : 'Scene text (editable)'}
                <Textarea value={scene.text} onChange={(e) => editSceneText(e.target.value)} rows={5} className="bg-slate-950/75 border-white/15 text-white leading-relaxed" />
              </label>
            ) : (
              <p className="text-sm text-slate-300 leading-relaxed">
                {isAr
                  ? 'ده الغلاف. اتنقل بين المشاهد للمعاينة وتعديل النص، وبعدين نزّل الـ PDF.'
                  : 'This is the cover. Flip through scenes to preview and edit text, then download the PDF.'}
              </p>
            )}
            {preflight && (
              <p className="text-sm text-slate-200">
                {isAr
                  ? `صفحات داخلية: ${preflight.interiorPageCount} (حد KDP الأدنى 24: ${preflight.meetsKdpMinimum ? 'متحقق' : 'غير متحقق'}) + غلاف أمامي وخلفي، مقاس 8.5×8.5 مع هوامش قص.`
                  : `Interior pages: ${preflight.interiorPageCount} (KDP 24 minimum: ${preflight.meetsKdpMinimum ? 'met' : 'not met'}) + front/back covers, 8.5×8.5 with bleed.`}
              </p>
            )}
            <p className="text-sm text-amber-200/90 leading-relaxed">
              {isAr
                ? 'ملحوظة صريحة: رسومات المكتبة الحالية دقتها الفعلية حوالي 105–120 DPI عند مقاس الطباعة، مناسبة للنسخة الرقمية وإثبات الطباعة المحلية. دقة 300 DPI وشبه الطفل بالـ AI هييجوا مع مرحلة ربط مفتاح Gemini على السيرفر.'
                : 'Honest note: current library art is ~105–120 effective DPI at trim size — good for digital and local print proof. 300 DPI and AI child likeness arrive with the server Gemini key phase.'}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Button type="button" onClick={() => void exportPdf()} disabled={exporting} className="h-11 px-5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold gap-2">
                {exporting ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> : <FileDown className="w-5 h-5" aria-hidden="true" />}
                {exporting ? progress || (isAr ? 'بيجهز…' : 'Building…') : isAr ? 'نزّل PDF القصة' : 'Download Story PDF'}
              </Button>
              <Button type="button" variant="outline" onClick={save} className="h-11 px-5 rounded-full gap-2">
                <Save className="w-4 h-4" aria-hidden="true" />
                {isAr ? 'احفظ كمسودة' : 'Save Draft'}
              </Button>
              <Button type="button" variant="outline" asChild className="h-11 px-5 rounded-full">
                <Link to={`/admin/pdf-builder?draft=${encodeURIComponent(draft.key)}`} onClick={save}>
                  {isAr ? 'افتح في صانع PDF' : 'Open in PDF Builder'}
                </Link>
              </Button>
            </div>
          </div>
        </div>
        </>
      )}
    </section>
  );
}
