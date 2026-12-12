import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Home,
  PackageCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/useLanguage';
import { getOrders, type OrderRecord, type OrderStatus } from '@/lib/localStore';

/**
 * الرئيسية — four real numbers from local orders + "محتاج إجراء منك" list.
 * No charts, no invented stats: every count derives from getOrders().
 *
 * Status mapping (OrderStatus in localStore):
 * - طلبات جديدة: created in the last 7 days, not cancelled
 * - بانتظار العربون/الدفع: pending_deposit
 * - قيد التنفيذ: deposit_confirmed + in_preparation + draft_ready
 * - جاهزة للشحن: sent_to_print (قيد الطباعة والشحن)
 */

const STATUS_LABEL: Record<OrderStatus, { ar: string; en: string; className: string }> = {
  pending_deposit: { ar: 'بانتظار العربون', en: 'Pending deposit', className: 'bg-amber-500/15 text-amber-200 border-amber-400/35' },
  deposit_confirmed: { ar: 'تم تأكيد العربون', en: 'Deposit confirmed', className: 'bg-sky-500/15 text-sky-200 border-sky-400/35' },
  in_preparation: { ar: 'جاري تجهيز القصة', en: 'In preparation', className: 'bg-purple-500/15 text-purple-200 border-purple-400/35' },
  draft_ready: { ar: 'المسودة جاهزة للمراجعة', en: 'Draft ready', className: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35' },
  sent_to_print: { ar: 'قيد الطباعة والشحن', en: 'Sent to print', className: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/35' },
  delivered: { ar: 'تم التوصيل', en: 'Delivered', className: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35' },
  cancelled: { ar: 'ملغي', en: 'Cancelled', className: 'bg-red-500/15 text-red-200 border-red-400/35' },
};

/** The single next action Samuel needs to take for an order in this status. */
const NEXT_STEP: Partial<Record<OrderStatus, { ar: string; en: string }>> = {
  pending_deposit: { ar: 'أكّد العربون', en: 'Confirm deposit' },
  deposit_confirmed: { ar: 'ابدأ تجهيز القصة', en: 'Start the story' },
  in_preparation: { ar: 'كمّل القصة', en: 'Finish the story' },
  draft_ready: { ar: 'راجع وابعت للطباعة', en: 'Review & send to print' },
  sent_to_print: { ar: 'أكّد التوصيل', en: 'Confirm delivery' },
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default function AdminOverview() {
  const { language, isRTL } = useLanguage();
  const isAr = language === 'ar';
  const [orders] = useState<OrderRecord[]>(() => getOrders());
  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;

  const numbers = useMemo(() => {
    const now = Date.now();
    return [
      {
        key: 'new',
        labelAr: 'طلبات جديدة', labelEn: 'New orders',
        hintAr: 'آخر ٧ أيام', hintEn: 'Last 7 days',
        value: orders.filter((o) => o.status !== 'cancelled' && now - o.createdAt <= SEVEN_DAYS_MS).length,
        icon: Sparkles,
        iconClass: 'bg-cyan-500/15 border-cyan-400/25 text-cyan-300',
        valueClass: 'text-white',
      },
      {
        key: 'awaiting',
        labelAr: 'بانتظار العربون/الدفع', labelEn: 'Awaiting deposit/payment',
        hintAr: 'لسه ما أكّدتش العربون', hintEn: 'Deposit not confirmed yet',
        value: orders.filter((o) => o.status === 'pending_deposit').length,
        icon: Clock,
        iconClass: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
        valueClass: 'text-amber-300',
      },
      {
        key: 'in-progress',
        labelAr: 'قيد التنفيذ', labelEn: 'In progress',
        hintAr: 'من تأكيد العربون لحد المسودة', hintEn: 'Deposit confirmed to draft',
        value: orders.filter((o) => ['deposit_confirmed', 'in_preparation', 'draft_ready'].includes(o.status)).length,
        icon: Wand2,
        iconClass: 'bg-purple-500/15 border-purple-400/25 text-purple-300',
        valueClass: 'text-purple-300',
      },
      {
        key: 'ready',
        labelAr: 'جاهزة للشحن', labelEn: 'Ready to ship',
        hintAr: 'قيد الطباعة والشحن', hintEn: 'Printing & shipping',
        value: orders.filter((o) => o.status === 'sent_to_print').length,
        icon: PackageCheck,
        iconClass: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300',
        valueClass: 'text-emerald-300',
      },
    ];
  }, [orders]);

  // Everything still needing Samuel, oldest first so nothing ages unnoticed.
  const needsAction = useMemo(
    () => orders
      .filter((o) => o.status !== 'delivered' && o.status !== 'cancelled')
      .sort((a, b) => a.createdAt - b.createdAt),
    [orders],
  );

  return (
    <AdminLayout>
      <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-6 max-w-[min(100%,72rem)] mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center shrink-0">
            <Home className="w-6 h-6 text-cyan-300" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-editorial">
              {isAr ? 'الرئيسية' : 'Home'}
            </h1>
            <p className="text-sm text-slate-300">
              {isAr
                ? 'أرقام حقيقية من طلباتك المحلية، واللي محتاج إجراء منك.'
                : 'Real numbers from your local orders, and what needs your action.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4">
          {numbers.map((item) => (
            <div key={item.key} className="glass-card p-5 space-y-2 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-slate-200 leading-snug">
                  {isAr ? item.labelAr : item.labelEn}
                </span>
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.iconClass}`}>
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
              <p className={`text-4xl font-extrabold font-numeric ${item.valueClass}`}>{item.value}</p>
              <p className="text-xs text-slate-400">{isAr ? item.hintAr : item.hintEn}</p>
            </div>
          ))}
        </div>

        <section
          className="glass-card rounded-3xl p-5 sm:p-6 space-y-4"
          aria-label={isAr ? 'محتاج إجراء منك' : 'Needs your action'}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-white">
              {isAr ? 'محتاج إجراء منك' : 'Needs your action'}
              {needsAction.length > 0 && (
                <span className="font-numeric text-cyan-300"> ({needsAction.length})</span>
              )}
            </h2>
            <Button
              type="button"
              variant="outline"
              asChild
              className="min-h-11 rounded-full border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white text-sm font-semibold gap-1.5"
            >
              <Link to="/admin/orders">
                {isAr ? 'كل الطلبات' : 'All orders'}
                <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {needsAction.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto" aria-hidden="true" />
              <p className="text-white font-bold">
                {orders.length === 0
                  ? isAr ? 'لسه مفيش طلبات' : 'No orders yet'
                  : isAr ? 'مفيش حاجة مستنياك 🎉' : 'Nothing waiting on you 🎉'}
              </p>
              <p className="text-sm text-slate-400">
                {orders.length === 0
                  ? isAr
                    ? 'أول ما يوصل طلب هيظهر هنا وفي صفحة الطلبات.'
                    : 'The first order will appear here and on the Orders page.'
                  : isAr
                    ? 'كل الطلبات إما اتوصّلت أو اتلغت.'
                    : 'Every order is delivered or cancelled.'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {needsAction.map((order) => {
                const childNames = order.items
                  .map((item) => item.childName?.trim())
                  .filter(Boolean)
                  .join(isAr ? '، ' : ', ');
                const next = NEXT_STEP[order.status];
                return (
                  <li key={order.id} className="py-3 flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-sm text-white font-semibold truncate">
                        <span className="font-mono font-numeric text-cyan-300" dir="ltr">
                          {order.reference}
                        </span>{' '}
                        · {order.customerName}
                        {childNames && (
                          <span className="text-slate-300 font-normal">
                            {' '}· {isAr ? 'البطل:' : 'Hero:'} {childNames}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 font-numeric">
                        {new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-GB', {
                          day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
                        }).format(order.createdAt)}
                      </p>
                    </div>
                    <Badge
                      className={`border text-xs rounded-full px-2.5 py-1 shrink-0 self-start sm:self-center ${STATUS_LABEL[order.status].className}`}
                    >
                      {isAr ? STATUS_LABEL[order.status].ar : STATUS_LABEL[order.status].en}
                    </Badge>
                    <Button
                      type="button"
                      asChild
                      className="min-h-11 px-4 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-extrabold gap-1.5 shrink-0"
                    >
                      <Link to={`/admin/orders?order=${encodeURIComponent(order.id)}`}>
                        {next ? (isAr ? next.ar : next.en) : isAr ? 'افتح الطلب' : 'Open order'}
                        <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
