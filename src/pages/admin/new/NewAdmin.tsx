import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy, Eye, Image as ImageIcon, Loader2, Monitor, Plus,
  Rocket, Save, Smartphone, Trash2, Undo2, Upload, AlertTriangle, MapPin,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  type HomepageContent, type LocalizedText, type TitleParts,
} from '@/features/siteContent/homepageContent';
import {
  deleteSiteMedia, fetchDraftHomepage, fetchPublishedHomepage, listSiteMedia,
  publishHomepageDraft, revertHomepage, saveHomepageDraft, uploadSiteMedia,
  type SiteMediaItem,
} from '@/features/siteContent/siteContentService';

const inputCls = 'w-full min-h-[44px] rounded-xl bg-slate-950/60 border border-white/12 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/70';
const btnCls = 'inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full text-sm font-semibold border border-white/15 bg-white/5 text-slate-100 hover:bg-white/10 disabled:opacity-50 disabled:pointer-events-none';
const primaryBtn = 'inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 shadow-[0_8px_28px_rgba(124,58,237,0.35)] hover:brightness-110 disabled:opacity-50 disabled:pointer-events-none';

export function NewAdminShell({ title, children }: { title: string; children: ReactNode }) {
  void title;
  return (
    <AdminLayout>
      <div dir="rtl">{children}</div>
    </AdminLayout>
  );
}

function AdminAccountWarning() {
  const { isAdmin, user } = useAuth();
  if (isAdmin) return null;
  return (
    <div role="alert" className="glass-card rounded-2xl border-amber-400/35 p-4 flex gap-3 text-sm text-amber-100">
      <AlertTriangle className="w-5 h-5 shrink-0 text-amber-300" aria-hidden="true" />
      <p>
        أنت داخل برمز الاستوديو المحلي{user ? '' : ' من غير حساب'} — التعديل والنشر ورفع الصور محتاجين
        حساب حقيقي بصلاحية أدمن. سجّل من <Link to="/auth" className="underline font-bold">صفحة تسجيل الدخول</Link> وبعتلنا
        إيميلك عشان نفعّل الصلاحية. تقدر تتفرج على المحرر دلوقتي، بس الحفظ هيترفض من قاعدة البيانات.
      </p>
    </div>
  );
}

/* ---------- field primitives ---------- */

type Path = (string | number)[];

function setPath<T>(obj: T, path: Path, value: unknown): T {
  const clone = structuredClone(obj) as Record<string, unknown>;
  let cursor: Record<string, unknown> = clone;
  for (let i = 0; i < path.length - 1; i += 1) {
    cursor = cursor[path[i]] as Record<string, unknown>;
  }
  cursor[path[path.length - 1]] = value;
  return clone as T;
}

interface EditorCtx {
  content: HomepageContent;
  update: (path: Path, value: unknown) => void;
  pickImage: (apply: (url: string) => void) => void;
}

function LocalizedField({ ctx, label, path, value, multiline }: {
  ctx: EditorCtx; label: string; path: Path; value: LocalizedText; multiline?: boolean;
}) {
  const Field = multiline ? 'textarea' : 'input';
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-slate-200">{label} — عربي</span>
        <Field className={inputCls} rows={multiline ? 3 : undefined} value={value.ar}
          onChange={(e) => ctx.update([...path, 'ar'], e.target.value)} />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-slate-200">{label} — English</span>
        <Field dir="ltr" className={inputCls} rows={multiline ? 3 : undefined} value={value.en}
          onChange={(e) => ctx.update([...path, 'en'], e.target.value)} />
      </label>
    </div>
  );
}

function TitleField({ ctx, label, path, value }: { ctx: EditorCtx; label: string; path: Path; value: TitleParts }) {
  return (
    <fieldset className="space-y-3 rounded-2xl border border-white/10 p-3.5">
      <legend className="px-1 text-sm font-bold text-cyan-200">{label} (الجزء الملوّن في النص)</legend>
      <LocalizedField ctx={ctx} label="قبل الملوّن" path={[...path, 'before']} value={value.before} />
      <LocalizedField ctx={ctx} label="الجزء الملوّن" path={[...path, 'accent']} value={value.accent} />
      <LocalizedField ctx={ctx} label="بعد الملوّن" path={[...path, 'after']} value={value.after} />
    </fieldset>
  );
}

function ImageField({ ctx, label, path, value }: { ctx: EditorCtx; label: string; path: Path; value: string }) {
  return (
    <div className="flex items-start gap-3">
      {value ? <img src={value} alt="" className="w-20 h-20 rounded-2xl object-cover border border-white/15 shrink-0" /> : null}
      <label className="block flex-1 space-y-1.5">
        <span className="text-sm font-semibold text-slate-200">{label}</span>
        <span className="flex gap-2">
          <input dir="ltr" className={inputCls} value={value} placeholder="/path أو رابط صورة"
            onChange={(e) => ctx.update(path, e.target.value)} />
          <button type="button" className={btnCls} onClick={() => ctx.pickImage((url) => ctx.update(path, url))}>
            <ImageIcon className="w-4 h-4" aria-hidden="true" /> اختر
          </button>
        </span>
      </label>
    </div>
  );
}

function Section({ id, title, hint, children, open, active, onActivate, onToggle }: {
  id: string; title: string; hint: string; children: ReactNode;
  open?: boolean; active?: boolean;
  onActivate: (id: string) => void; onToggle: (id: string, open: boolean) => void;
}) {
  return (
    <details
      id={`editor-section-${id}`}
      open={open}
      onToggle={(e) => onToggle(id, (e.target as HTMLDetailsElement).open)}
      onMouseEnter={() => onActivate(id)}
      onFocusCapture={() => onActivate(id)}
      className={`glass-card rounded-3xl p-4 sm:p-6 group scroll-mt-28 transition-shadow ${active ? 'border-amber-300/70 shadow-[0_0_0_2px_rgba(245,197,66,0.55)]' : 'border-white/12'}`}
    >
      <summary className="cursor-pointer font-bold font-editorial text-white text-lg min-h-[44px] flex items-center">{title}</summary>
      <p className="mt-1.5 flex items-start gap-1.5 text-sm text-amber-200/90">
        <MapPin className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>بيظهر فين: {hint}</span>
      </p>
      <div className="mt-4 space-y-5">{children}</div>
    </details>
  );
}

/* ---------- media picker + library ---------- */

function MediaPicker({ onClose, onPick }: { onClose: () => void; onPick: (url: string) => void }) {
  const [items, setItems] = useState<SiteMediaItem[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const load = useCallback(async () => {
    try { setItems(await listSiteMedia()); } catch (e) { toast.error(e instanceof Error ? e.message : 'تعذر تحميل الصور'); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="اختيار صورة">
      <div className="glass-card rounded-3xl border-white/15 w-full max-w-3xl max-h-[85vh] overflow-y-auto p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold font-editorial text-white text-lg">مكتبة الصور</h2>
          <div className="flex gap-2">
            <button type="button" className={btnCls} disabled={busy} onClick={() => fileRef.current?.click()}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} ارفع صورة
            </button>
            <button type="button" className={btnCls} onClick={onClose}>إغلاق</button>
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="رفع صورة"
          onChange={async (e) => {
            const file = e.target.files?.[0]; if (!file) return;
            setBusy(true);
            try { const item = await uploadSiteMedia(file); toast.success('اترفعت الصورة'); onPick(item.url); }
            catch (err) { toast.error(err instanceof Error ? err.message : 'فشل الرفع'); }
            finally { setBusy(false); }
          }} />
        {items.length === 0
          ? <p className="text-slate-300 text-sm">لسه مفيش صور مرفوعة. ارفع أول صورة وهتظهر هنا.</p>
          : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {items.map((item) => (
                <button key={item.name} type="button" onClick={() => onPick(item.url)}
                  className="rounded-2xl overflow-hidden border border-white/12 hover:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-primary/70">
                  <img src={item.url} alt={item.name} className="w-full h-28 object-cover" loading="lazy" />
                  <span className="block px-2 py-1.5 text-xs text-slate-300 truncate" dir="ltr">{item.name}</span>
                </button>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}

export function NewAdminMedia() {
  const [items, setItems] = useState<SiteMediaItem[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const load = useCallback(async () => {
    try { setItems(await listSiteMedia()); } catch (e) { toast.error(e instanceof Error ? e.message : 'تعذر تحميل الصور'); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return (
    <NewAdminShell title="مكتبة الصور">
      <div className="space-y-6">
        <AdminAccountWarning />
        <div className="flex flex-wrap items-center gap-3">
          <div className="me-auto">
            <h1 className="text-2xl font-extrabold font-editorial text-white">مكتبة الصور</h1>
            <p className="text-sm text-slate-300 mt-1">الصور بتتضغط وتتحول WebP قبل الرفع عشان الموقع يفضل خفيف.</p>
          </div>
          <button type="button" className={primaryBtn} disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} ارفع صورة
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="رفع صورة"
            onChange={async (e) => {
              const file = e.target.files?.[0]; if (!file) return;
              setBusy(true);
              try { await uploadSiteMedia(file); toast.success('اترفعت الصورة'); await load(); }
              catch (err) { toast.error(err instanceof Error ? err.message : 'فشل الرفع'); }
              finally { setBusy(false); e.target.value = ''; }
            }} />
        </div>
        {items.length === 0
          ? <p className="glass-card rounded-3xl border-white/12 p-6 text-slate-300">لسه مفيش صور مرفوعة في المكتبة.</p>
          : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {items.map((item) => (
                <figure key={item.name} className="glass-card rounded-3xl border-white/12 overflow-hidden">
                  <img src={item.url} alt={item.name} className="w-full h-36 object-cover" loading="lazy" />
                  <figcaption className="p-3 space-y-2">
                    <p className="text-xs text-slate-300 truncate" dir="ltr">{item.name}</p>
                    <div className="flex gap-2">
                      <button type="button" className={btnCls}
                        onClick={async () => { await navigator.clipboard.writeText(item.url); toast.success('اتنسخ الرابط'); }}>
                        <Copy className="w-4 h-4" /> نسخ الرابط
                      </button>
                      <button type="button" aria-label={`حذف ${item.name}`}
                        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-red-400/35 text-red-200 hover:bg-red-500/15"
                        onClick={async () => {
                          if (!window.confirm('تحذف الصورة دي نهائيًا؟ لو مستخدمة في الموقع هتختفي منه.')) return;
                          try { await deleteSiteMedia(item.name); toast.success('اتحذفت'); await load(); }
                          catch (err) { toast.error(err instanceof Error ? err.message : 'فشل الحذف'); }
                        }}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
      </div>
    </NewAdminShell>
  );
}

/* ---------- homepage editor ---------- */

export function NewAdminHomepage() {
  const [content, setContent] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [loaded, setLoaded] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [busy, setBusy] = useState('');
  const [picker, setPicker] = useState<((url: string) => void) | null>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({ hero: true });
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const previewRef = useRef<HTMLIFrameElement>(null);
  const activeRef = useRef(activeSection);
  activeRef.current = activeSection;

  const postToPreview = useCallback((msg: Record<string, unknown>) => {
    previewRef.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);

  const activateSection = useCallback((id: string) => {
    if (activeRef.current !== id) setActiveSection(id);
    postToPreview({ type: 'bv-preview-highlight', section: id });
  }, [postToPreview]);

  // Instant draft reflection in the live preview.
  useEffect(() => {
    if (!loaded) return;
    const t = window.setTimeout(() => {
      postToPreview({ type: 'bv-preview-content', content });
      postToPreview({ type: 'bv-preview-highlight', section: activeRef.current });
    }, 150);
    return () => window.clearTimeout(t);
  }, [content, loaded, postToPreview]);

  // Clicking an element in the preview opens its editor section.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; section?: string };
      if (data?.type === 'bv-preview-ready') {
        postToPreview({ type: 'bv-preview-content', content });
        postToPreview({ type: 'bv-preview-highlight', section: activeRef.current });
      } else if (data?.type === 'bv-preview-select' && data.section) {
        const id = data.section;
        setActiveSection(id);
        setOpenSections((prev) => ({ ...prev, [id]: true }));
        window.setTimeout(() => {
          const el = document.getElementById(`editor-section-${id}`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          el?.querySelector<HTMLElement>('input, textarea, select, button')?.focus({ preventScroll: true });
        }, 80);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [content, postToPreview]);

  const sectionProps = (id: string) => ({
    id,
    open: Boolean(openSections[id]),
    active: activeSection === id,
    onActivate: activateSection,
    onToggle: (sid: string, open: boolean) =>
      setOpenSections((prev) => (prev[sid] === open ? prev : { ...prev, [sid]: open })),
  });

  useEffect(() => {
    (async () => {
      const draft = await fetchDraftHomepage().catch(() => null);
      if (draft) { setContent(draft); setHasDraft(true); }
      else setContent(await fetchPublishedHomepage().catch(() => DEFAULT_HOMEPAGE_CONTENT));
      setLoaded(true);
    })();
  }, []);

  const ctx: EditorCtx = {
    content,
    update: (path, value) => setContent((prev) => setPath(prev, path, value)),
    pickImage: (apply) => setPicker(() => apply),
  };
  const c = content;

  const run = async (label: string, fn: () => Promise<void>, ok: string) => {
    setBusy(label);
    try { await fn(); toast.success(ok); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'حصلت مشكلة'); }
    finally { setBusy(''); }
  };
  const saveDraft = () => run('save', async () => { await saveHomepageDraft(content); setHasDraft(true); }, 'اتحفظت المسودة');
  const publish = () => run('publish', async () => {
    await saveHomepageDraft(content); await publishHomepageDraft(); setHasDraft(false);
  }, 'اتنشرت الرئيسية الجديدة 🎉');
  const revert = () => {
    if (!window.confirm('ترجع للنسخة المنشورة اللي قبل دي؟')) return;
    void run('revert', async () => { await revertHomepage(); setContent(await fetchPublishedHomepage()); }, 'رجعنا للنسخة اللي قبلها');
  };

  if (!loaded) {
    return <NewAdminShell title="محرر الرئيسية"><p className="text-slate-300 flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> بنحمّل المحتوى…</p></NewAdminShell>;
  }

  return (
    <NewAdminShell title="محرر الصفحة الرئيسية">
      <div className="space-y-5">
        <AdminAccountWarning />
        <div className="flex flex-wrap items-center gap-3">
          <div className="me-auto">
            <h1 className="text-2xl font-extrabold font-editorial text-white">محرر الصفحة الرئيسية</h1>
            <p className="text-sm text-slate-300 mt-1">
              {hasDraft ? 'فيه مسودة محفوظة لسه ما اتنشرتش.' : 'بتعدّل على النسخة المنشورة — احفظ مسودة الأول وعاينها قبل النشر.'}
            </p>
          </div>
          <button type="button" className={btnCls} disabled={!!busy} onClick={saveDraft}>
            {busy === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} حفظ مسودة
          </button>
          <a className={btnCls} href="/?preview=draft" target="_blank" rel="noreferrer">
            <Eye className="w-4 h-4" /> معاينة المسودة
          </a>
          <button type="button" className={btnCls} disabled={!!busy} onClick={revert}>
            <Undo2 className="w-4 h-4" /> استرجاع السابق
          </button>
          <button type="button" className={primaryBtn} disabled={!!busy} onClick={publish}>
            {busy === 'publish' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />} نشر
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-5 items-start">
        <div className="space-y-5 min-w-0">
        <Section {...sectionProps('banner')} title="شريط إعلاني" hint="شريط رفيع في أعلى الصفحة الرئيسية، فوق أول شاشة على طول.">
          <label className="flex items-center gap-3 text-sm font-semibold text-slate-200 min-h-[44px]">
            <input type="checkbox" className="w-5 h-5 accent-cyan-400" checked={c.banner.enabled}
              onChange={(e) => ctx.update(['banner', 'enabled'], e.target.checked)} />
            إظهار الشريط الإعلاني
          </label>
          <LocalizedField ctx={ctx} label="نص الشريط" path={['banner', 'text']} value={c.banner.text} />
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-slate-200">رابط الشريط</span>
            <input dir="ltr" className={inputCls} value={c.banner.link} placeholder="/stories"
              onChange={(e) => ctx.update(['banner', 'link'], e.target.value)} />
          </label>
        </Section>

        <Section {...sectionProps('hero')} title="الهيرو — أول شاشة" hint="أول حاجة الزائر بيشوفها: العنوان الكبير والزرار وشرائح الكتب.">
          <LocalizedField ctx={ctx} label="السطر الصغير فوق العنوان" path={['hero', 'eyebrow']} value={c.hero.eyebrow} />
          <TitleField ctx={ctx} label="العنوان الرئيسي" path={['hero', 'title']} value={c.hero.title} />
          <LocalizedField ctx={ctx} label="الوصف" path={['hero', 'subtitle']} value={c.hero.subtitle} multiline />
          <LocalizedField ctx={ctx} label="زرار الإنشاء" path={['hero', 'ctaLabel']} value={c.hero.ctaLabel} />
          <LocalizedField ctx={ctx} label="رابط المكتبة" path={['hero', 'secondaryLabel']} value={c.hero.secondaryLabel} />
          <LocalizedField ctx={ctx} label="سطر السعر" path={['hero', 'priceLine']} value={c.hero.priceLine} />
          {c.hero.trust.map((item, i) => (
            <LocalizedField key={i} ctx={ctx} label={`نقطة ثقة ${i + 1}`} path={['hero', 'trust', i]} value={item} />
          ))}
          <h3 className="font-bold text-white pt-2">شرائح الكتب في الهيرو</h3>
          {c.showcase.heroBooks.map((book, i) => (
            <div key={book.id} className="rounded-2xl border border-white/10 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-cyan-200 text-sm">شريحة {i + 1}: {book.titleAr}</p>
                <button type="button" className="text-red-200 text-sm min-h-[44px] px-2" disabled={c.showcase.heroBooks.length <= 1}
                  onClick={() => ctx.update(['showcase', 'heroBooks'], c.showcase.heroBooks.filter((_, j) => j !== i))}>
                  حذف الشريحة
                </button>
              </div>
              <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">عنوان الكتاب (عربي)</span>
                <input className={inputCls} value={book.titleAr} onChange={(e) => ctx.update(['showcase', 'heroBooks', i, 'titleAr'], e.target.value)} /></label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">العنوان بالإنجليزي</span>
                  <input dir="ltr" className={inputCls} value={book.titleEn} onChange={(e) => ctx.update(['showcase', 'heroBooks', i, 'titleEn'], e.target.value)} /></label>
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">الشارة (عربي)</span>
                  <input className={inputCls} value={book.badgeAr} onChange={(e) => ctx.update(['showcase', 'heroBooks', i, 'badgeAr'], e.target.value)} /></label>
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">الشارة (English)</span>
                  <input dir="ltr" className={inputCls} value={book.badgeEn} onChange={(e) => ctx.update(['showcase', 'heroBooks', i, 'badgeEn'], e.target.value)} /></label>
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">لون التوهج</span>
                  <input dir="ltr" type="color" className="h-11 w-full rounded-xl bg-slate-950/60 border border-white/12 px-2" value={book.accentColor}
                    onChange={(e) => ctx.update(['showcase', 'heroBooks', i, 'accentColor'], e.target.value)} /></label>
              </div>
              <ImageField ctx={ctx} label="صورة الغلاف" path={['showcase', 'heroBooks', i, 'coverImage']} value={book.coverImage} />
              <ImageField ctx={ctx} label="الصورة المصغرة" path={['showcase', 'heroBooks', i, 'miniPreviewImage']} value={book.miniPreviewImage} />
            </div>
          ))}
          <button type="button" className={btnCls} onClick={() => ctx.update(['showcase', 'heroBooks'], [
            ...c.showcase.heroBooks,
            { id: `hero-${Date.now()}`, titleAr: 'قصة جديدة', titleEn: 'New Story', badgeAr: 'جديد', badgeEn: 'New', coverImage: '', miniPreviewImage: '', linkedStoryId: '', accentColor: '#00D9FF' },
          ])}>
            <Plus className="w-4 h-4" /> إضافة شريحة
          </button>
        </Section>

        <Section {...sectionProps('transformation')} title="قسم التحوّل (قبل / بعد)" hint="تاني قسم بعد أول شاشة: صورة الطفل قبل وبعد ما تبقى رسم قصصي.">
          <LocalizedField ctx={ctx} label="السطر الصغير" path={['transformation', 'eyebrow']} value={c.transformation.eyebrow} />
          <TitleField ctx={ctx} label="العنوان" path={['transformation', 'title']} value={c.transformation.title} />
          <LocalizedField ctx={ctx} label="الوصف" path={['transformation', 'subtitle']} value={c.transformation.subtitle} multiline />
          {c.showcase.characterCards.map((card, i) => (
            <div key={card.id} className="rounded-2xl border border-white/10 p-3.5 space-y-3">
              <p className="font-semibold text-cyan-200 text-sm">{card.titleAr || card.title}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">العنوان (عربي)</span>
                  <input className={inputCls} value={card.titleAr ?? ''} onChange={(e) => ctx.update(['showcase', 'characterCards', i, 'titleAr'], e.target.value)} /></label>
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">العنوان (English)</span>
                  <input dir="ltr" className={inputCls} value={card.titleEn ?? ''} onChange={(e) => ctx.update(['showcase', 'characterCards', i, 'titleEn'], e.target.value)} /></label>
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">الوصف (عربي)</span>
                  <input className={inputCls} value={card.subtitleAr ?? ''} onChange={(e) => ctx.update(['showcase', 'characterCards', i, 'subtitleAr'], e.target.value)} /></label>
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">الوصف (English)</span>
                  <input dir="ltr" className={inputCls} value={card.subtitleEn ?? ''} onChange={(e) => ctx.update(['showcase', 'characterCards', i, 'subtitleEn'], e.target.value)} /></label>
              </div>
              <ImageField ctx={ctx} label="الصورة الأساسية" path={['showcase', 'characterCards', i, 'primaryImage']} value={card.primaryImage} />
              {card.secondaryImage !== undefined && (
                <ImageField ctx={ctx} label="الصورة الثانية (بعد التحوّل)" path={['showcase', 'characterCards', i, 'secondaryImage']} value={card.secondaryImage} />
              )}
              {card.variations.map((variation, j) => (
                <ImageField key={j} ctx={ctx} label={`صورة: ${variation.labelAr || variation.label}`}
                  path={['showcase', 'characterCards', i, 'variations', j, 'image']} value={variation.image} />
              ))}
            </div>
          ))}
        </Section>

        <Section {...sectionProps('stories')} title="قسم مكتبة القصص" hint="قسم القصص الجاهزة في نص الرئيسية — هنا بتعدّل عنوانه بس، والقصص نفسها من الكتالوج.">
          <LocalizedField ctx={ctx} label="السطر الصغير" path={['stories', 'eyebrow']} value={c.stories.eyebrow} />
          <TitleField ctx={ctx} label="العنوان" path={['stories', 'title']} value={c.stories.title} />
          <LocalizedField ctx={ctx} label="الوصف" path={['stories', 'subtitle']} value={c.stories.subtitle} multiline />
        </Section>

        <Section {...sectionProps('features')} title="إزاي بتعمل قصتك؟ + ضمان المسودة" hint="قسم الخطوات الثلاثة وبطاقة ضمان مراجعة المسودة، بعد مكتبة القصص.">
          <LocalizedField ctx={ctx} label="السطر الصغير" path={['features', 'eyebrow']} value={c.features.eyebrow} />
          <TitleField ctx={ctx} label="العنوان" path={['features', 'title']} value={c.features.title} />
          <LocalizedField ctx={ctx} label="الوصف" path={['features', 'subtitle']} value={c.features.subtitle} multiline />
          {c.features.steps.map((step, i) => (
            <div key={step.id} className="space-y-3">
              <LocalizedField ctx={ctx} label={`خطوة ${i + 1} — العنوان`} path={['features', 'steps', i, 'title']} value={step.title} />
              <LocalizedField ctx={ctx} label={`خطوة ${i + 1} — الوصف`} path={['features', 'steps', i, 'body']} value={step.body} multiline />
            </div>
          ))}
          <TitleField ctx={ctx} label="عنوان الضمان" path={['features', 'guaranteeTitle']} value={c.features.guaranteeTitle} />
          <LocalizedField ctx={ctx} label="وصف الضمان" path={['features', 'guaranteeBody']} value={c.features.guaranteeBody} multiline />
          {c.features.guaranteePoints.map((point, i) => (
            <LocalizedField key={i} ctx={ctx} label={`نقطة ضمان ${i + 1}`} path={['features', 'guaranteePoints', i]} value={point} />
          ))}
        </Section>

        <Section {...sectionProps('warm')} title="لحظة القراءة الدافئة" hint="القسم اللي فيه صورة الأهل بيقرأوا مع طفلهم، قبل آراء الأهالي.">
          <ImageField ctx={ctx} label="صورة القسم" path={['warm', 'image']} value={c.warm.image} />
          <LocalizedField ctx={ctx} label="وصف الصورة (لإمكانية الوصول)" path={['warm', 'imageAlt']} value={c.warm.imageAlt} />
          <LocalizedField ctx={ctx} label="السطر الصغير" path={['warm', 'eyebrow']} value={c.warm.eyebrow} />
          <LocalizedField ctx={ctx} label="العنوان" path={['warm', 'title']} value={c.warm.title} />
          <LocalizedField ctx={ctx} label="الوصف" path={['warm', 'body']} value={c.warm.body} multiline />
          {c.warm.points.map((point, i) => (
            <div key={point.id} className="space-y-3">
              <LocalizedField ctx={ctx} label={`نقطة ${i + 1} — العنوان`} path={['warm', 'points', i, 'title']} value={point.title} />
              <LocalizedField ctx={ctx} label={`نقطة ${i + 1} — الوصف`} path={['warm', 'points', i, 'body']} value={point.body} multiline />
            </div>
          ))}
        </Section>

        <Section {...sectionProps('reviews')} title="آراء الأهالي + الدعوة الختامية" hint="بطاقات آراء الأهالي والدعوة اللي تحتها، قرب آخر الصفحة.">
          <LocalizedField ctx={ctx} label="السطر الصغير" path={['reviewsHeading', 'eyebrow']} value={c.reviewsHeading.eyebrow} />
          <TitleField ctx={ctx} label="العنوان" path={['reviewsHeading', 'title']} value={c.reviewsHeading.title} />
          <LocalizedField ctx={ctx} label="الوصف" path={['reviewsHeading', 'subtitle']} value={c.reviewsHeading.subtitle} multiline />
          {c.showcase.reviews.map((review, i) => (
            <div key={review.id} className="rounded-2xl border border-white/10 p-3.5 space-y-3">
              <p className="font-semibold text-cyan-200 text-sm">{review.parentName}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">الاسم</span>
                  <input className={inputCls} value={review.parentName} onChange={(e) => ctx.update(['showcase', 'reviews', i, 'parentName'], e.target.value)} /></label>
                <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">المدينة (عربي)</span>
                  <input className={inputCls} value={review.cityAr ?? ''} onChange={(e) => ctx.update(['showcase', 'reviews', i, 'cityAr'], e.target.value)} /></label>
              </div>
              <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">نص الرأي (عربي)</span>
                <textarea rows={3} className={inputCls} value={review.messageAr}
                  onChange={(e) => ctx.update(['showcase', 'reviews', i, 'messageAr'], e.target.value)} /></label>
              <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-200">نص الرأي بالإنجليزي</span>
                <textarea dir="ltr" rows={3} className={inputCls} value={review.messageEn}
                  onChange={(e) => ctx.update(['showcase', 'reviews', i, 'messageEn'], e.target.value)} /></label>
              <ImageField ctx={ctx} label="صورة الرأي" path={['showcase', 'reviews', i, 'avatarUrl']} value={review.avatarUrl ?? ''} />
            </div>
          ))}
          <LocalizedField ctx={ctx} label="الدعوة الختامية — السطر الصغير" path={['reviewsClosing', 'eyebrow']} value={c.reviewsClosing.eyebrow} />
          <TitleField ctx={ctx} label="الدعوة الختامية — العنوان" path={['reviewsClosing', 'title']} value={c.reviewsClosing.title} />
          <LocalizedField ctx={ctx} label="الدعوة الختامية — الوصف" path={['reviewsClosing', 'body']} value={c.reviewsClosing.body} multiline />
        </Section>

        <Section {...sectionProps('faq')} title="الخصوصية والأسئلة الشائعة" hint="آخر قسم في الرئيسية: وعد الخصوصية والأسئلة اللي بتتفتح وتتقفل.">
          <LocalizedField ctx={ctx} label="شارة الخصوصية" path={['faq', 'privacyEyebrow']} value={c.faq.privacyEyebrow} />
          <TitleField ctx={ctx} label="عنوان الخصوصية" path={['faq', 'privacyTitle']} value={c.faq.privacyTitle} />
          <LocalizedField ctx={ctx} label="وصف الخصوصية" path={['faq', 'privacyBody']} value={c.faq.privacyBody} multiline />
          {c.faq.pillars.map((pillar, i) => (
            <div key={pillar.id} className="space-y-3">
              <LocalizedField ctx={ctx} label={`ركيزة خصوصية ${i + 1} — العنوان`} path={['faq', 'pillars', i, 'title']} value={pillar.title} />
              <LocalizedField ctx={ctx} label={`ركيزة خصوصية ${i + 1} — الوصف`} path={['faq', 'pillars', i, 'body']} value={pillar.body} multiline />
            </div>
          ))}
          <LocalizedField ctx={ctx} label="بطاقة الجودة — العنوان" path={['faq', 'qualityTitle']} value={c.faq.qualityTitle} />
          <LocalizedField ctx={ctx} label="بطاقة الجودة — الوصف" path={['faq', 'qualityBody']} value={c.faq.qualityBody} multiline />
          <LocalizedField ctx={ctx} label="بطاقة التوصيل — العنوان" path={['faq', 'deliveryTitle']} value={c.faq.deliveryTitle} />
          <LocalizedField ctx={ctx} label="بطاقة التوصيل — الوصف" path={['faq', 'deliveryBody']} value={c.faq.deliveryBody} multiline />
          <LocalizedField ctx={ctx} label="الأسئلة — السطر الصغير" path={['faq', 'eyebrow']} value={c.faq.eyebrow} />
          <TitleField ctx={ctx} label="الأسئلة — العنوان" path={['faq', 'title']} value={c.faq.title} />
          <LocalizedField ctx={ctx} label="الأسئلة — الوصف" path={['faq', 'subtitle']} value={c.faq.subtitle} multiline />
          {c.faq.items.map((item, i) => (
            <div key={item.id} className="rounded-2xl border border-white/10 p-3.5 space-y-3">
              <LocalizedField ctx={ctx} label={`سؤال ${i + 1} — الشارة`} path={['faq', 'items', i, 'badge']} value={item.badge} />
              <LocalizedField ctx={ctx} label={`سؤال ${i + 1}`} path={['faq', 'items', i, 'question']} value={item.question} multiline />
              <LocalizedField ctx={ctx} label={`إجابة ${i + 1}`} path={['faq', 'items', i, 'answer']} value={item.answer} multiline />
            </div>
          ))}
        </Section>

        </div>
        <aside aria-label="معاينة حية للصفحة الرئيسية" className="lg:sticky lg:top-24 min-w-0">
          <div className="glass-card rounded-3xl border-white/12 p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold font-editorial text-white me-auto">المعاينة الحية</p>
              <span className="text-xs text-slate-300">دوس على أي جزء فيها عشان تعدّله</span>
              <div className="flex rounded-full border border-white/15 overflow-hidden" role="group" aria-label="حجم المعاينة">
                <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-sm font-semibold ${device === 'desktop' ? 'bg-primary/20 text-cyan-100' : 'text-slate-300 hover:bg-white/5'}`}>
                  <Monitor className="w-4 h-4" aria-hidden="true" /> كمبيوتر
                </button>
                <button type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-sm font-semibold ${device === 'mobile' ? 'bg-primary/20 text-cyan-100' : 'text-slate-300 hover:bg-white/5'}`}>
                  <Smartphone className="w-4 h-4" aria-hidden="true" /> موبايل
                </button>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden border border-amber-300/25 bg-[#080c1c]">
              <iframe
                ref={previewRef}
                title="معاينة الصفحة الرئيسية"
                src="/?preview=draft"
                className="block h-[70vh] lg:h-[calc(100vh-220px)] min-h-[520px] mx-auto transition-[width] duration-300"
                style={{ width: device === 'mobile' ? 'min(390px, 100%)' : '100%' }}
                onLoad={() => {
                  postToPreview({ type: 'bv-preview-content', content });
                  postToPreview({ type: 'bv-preview-highlight', section: activeRef.current });
                }}
              />
            </div>
            <p className="text-xs text-slate-400">الجزء اللي بتعدّله بيتنور بإطار دهبي هنا. التعديل بيبان فورًا، بس مش بيتنشر غير لما تدوس «نشر».</p>
          </div>
        </aside>
        </div>

        <div className="flex flex-wrap gap-3 sticky bottom-4 glass-card rounded-full border-white/15 p-2.5 justify-center">
          <button type="button" className={btnCls} disabled={!!busy} onClick={saveDraft}><Save className="w-4 h-4" /> حفظ مسودة</button>
          <a className={btnCls} href="/?preview=draft" target="_blank" rel="noreferrer"><Eye className="w-4 h-4" /> معاينة</a>
          <button type="button" className={primaryBtn} disabled={!!busy} onClick={publish}><Rocket className="w-4 h-4" /> نشر</button>
        </div>
      </div>
      {picker && <MediaPicker onClose={() => setPicker(null)} onPick={(url) => { picker(url); setPicker(null); }} />}
    </NewAdminShell>
  );
}
