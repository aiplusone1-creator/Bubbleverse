import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Copy, Eye, Home, Image as ImageIcon, LayoutDashboard, Loader2, Plus,
  Rocket, Save, Trash2, Undo2, Upload, ExternalLink, AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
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
  const nav = [
    { to: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard, end: true },
    { to: '/admin/homepage', label: 'محرر الرئيسية', icon: Home, end: false },
    { to: '/admin/media', label: 'مكتبة الصور', icon: ImageIcon, end: false },
    { to: '/admin/legacy', label: 'الأدمن القديم', icon: ExternalLink, end: false },
  ];
  return (
    <div dir="rtl" className="min-h-screen bg-[#080c1c] bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.16),_rgba(8,12,28,1)_55%)] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#090e21]/85 backdrop-blur-md">
        <div className="bv-container-wide flex flex-wrap items-center gap-3 px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3 me-auto">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 flex items-center justify-center shadow-[0_0_24px_rgba(0,217,255,0.28)]">
              <span className="text-white font-extrabold font-editorial">B</span>
            </div>
            <div>
              <p className="font-bold font-editorial text-white leading-tight">بابل فيرس</p>
              <p className="text-xs text-cyan-300">{title}</p>
            </div>
          </div>
          <nav aria-label="أقسام الأدمن" className="flex flex-wrap items-center gap-1.5">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => `inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-sm font-semibold border transition-colors ${isActive ? 'bg-primary/15 text-primary border-cyan-400/35' : 'text-slate-300 border-transparent hover:bg-white/5 hover:text-white'}`}>
                <item.icon className="w-4 h-4" aria-hidden="true" />{item.label}
              </NavLink>
            ))}
            <Link to="/" className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-sm font-semibold text-cyan-200 hover:bg-white/5">
              عرض الموقع
            </Link>
          </nav>
        </div>
      </header>
      <main className="bv-container-wide px-4 sm:px-6 py-6 sm:py-8">{children}</main>
    </div>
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

export function NewAdminDashboard() {
  const cards = [
    { to: '/admin/homepage', icon: Home, title: 'محرر الصفحة الرئيسية', body: 'عدّل نصوص وصور الهيرو والأقسام والأسئلة الشائعة، احفظ مسودة، عاين، وبعدين انشر.' },
    { to: '/admin/media', icon: ImageIcon, title: 'مكتبة الصور', body: 'ارفع صور جديدة — بتتضغط وتتحول WebP لوحدها — واستخدمها في أي مكان في الرئيسية.' },
    { to: '/admin/orders', icon: LayoutDashboard, title: 'الطلبات (الأدمن القديم)', body: 'إدارة الطلبات والكتالوج والاستوديو لسه في الأدمن القديم لحد المراحل الجاية.' },
    { to: '/admin/legacy', icon: ExternalLink, title: 'الأدمن القديم', body: 'كل الصفحات القديمة زي ما هي، لحد ما ننقلها قسم قسم.' },
  ];
  return (
    <NewAdminShell title="لوحة التحكم الجديدة">
      <div className="space-y-6">
        <AdminAccountWarning />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-editorial text-white">أهلاً بيك في لوحة بابل فيرس 🫧</h1>
          <p className="text-slate-300 mt-2 max-w-2xl">من هنا هتعدّل محتوى الموقع وتنشره في ثواني من غير كود. المرحلة دي: الصفحة الرئيسية ومكتبة الصور. اللي جاي: المنتجات والأسعار والعروض والخصومات.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((card) => (
            <Link key={card.to} to={card.to} className="glass-card rounded-3xl p-5 sm:p-6 border-white/12 hover:border-cyan-400/35 transition-colors group">
              <card.icon className="w-7 h-7 text-cyan-300 mb-3" aria-hidden="true" />
              <h2 className="font-bold font-editorial text-white text-lg group-hover:text-cyan-200">{card.title}</h2>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">{card.body}</p>
            </Link>
          ))}
        </div>
      </div>
    </NewAdminShell>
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

function Section({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="glass-card rounded-3xl border-white/12 p-4 sm:p-6 group">
      <summary className="cursor-pointer font-bold font-editorial text-white text-lg min-h-[44px] flex items-center">{title}</summary>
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

        <Section title="شريط إعلاني (بانر فوق الهيرو)" open={c.banner.enabled}>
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

        <Section title="الهيرو — أول شاشة" open>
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

        <Section title="قسم التحوّل (قبل / بعد)">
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

        <Section title="قسم مكتبة القصص (العنوان فقط — المنتجات في المرحلة الجاية)">
          <LocalizedField ctx={ctx} label="السطر الصغير" path={['stories', 'eyebrow']} value={c.stories.eyebrow} />
          <TitleField ctx={ctx} label="العنوان" path={['stories', 'title']} value={c.stories.title} />
          <LocalizedField ctx={ctx} label="الوصف" path={['stories', 'subtitle']} value={c.stories.subtitle} multiline />
        </Section>

        <Section title="إزاي بتعمل قصتك؟ + ضمان المسودة">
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

        <Section title="لحظة القراءة الدافئة">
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

        <Section title="آراء الأهالي + الدعوة الختامية">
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

        <Section title="الخصوصية والأسئلة الشائعة">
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
