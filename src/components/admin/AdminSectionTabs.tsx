import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';

export type AdminSectionGroup = 'store' | 'settings';

interface SectionTab {
  to: string;
  pathname: string;
  hash?: string;
  labelAr: string;
  labelEn: string;
}

/**
 * Internal tab bar for the two grouped admin sections (المتجر / الإعدادات).
 * Tabs link to the existing admin pages (deep links keep working); settings
 * tabs that live inside AdminConfig point at section anchors there.
 */
const TABS: Record<AdminSectionGroup, SectionTab[]> = {
  store: [
    { to: '/admin/catalog', pathname: '/admin/catalog', labelAr: 'القصص', labelEn: 'Stories' },
    { to: '/admin/merch', pathname: '/admin/merch', labelAr: 'المنتجات', labelEn: 'Products' },
    { to: '/admin/growth', pathname: '/admin/growth', labelAr: 'أكواد الخصم', labelEn: 'Promo codes' },
    { to: '/admin/showcase', pathname: '/admin/showcase', labelAr: 'واجهة الموقع', labelEn: 'Storefront' },
  ],
  settings: [
    {
      to: '/admin/config#contact-payment',
      pathname: '/admin/config',
      hash: '#contact-payment',
      labelAr: 'التواصل والدفع',
      labelEn: 'Contact & payment',
    },
    {
      to: '/admin/config#shipping',
      pathname: '/admin/config',
      hash: '#shipping',
      labelAr: 'الشحن',
      labelEn: 'Shipping',
    },
    { to: '/admin/integrations', pathname: '/admin/integrations', labelAr: 'الربط', labelEn: 'Integrations' },
    {
      to: '/admin/config#backup',
      pathname: '/admin/config',
      hash: '#backup',
      labelAr: 'النسخ الاحتياطي',
      labelEn: 'Backup',
    },
  ],
};

export function AdminSectionTabs({ group }: { group: AdminSectionGroup }) {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const location = useLocation();

  const isActive = (tab: SectionTab) => {
    if (location.pathname !== tab.pathname) return false;
    if (!tab.hash) return true;
    // AdminConfig without a hash is the contact & payment tab.
    return location.hash === tab.hash || (tab.hash === '#contact-payment' && !location.hash);
  };

  return (
    <nav
      aria-label={isAr ? (group === 'store' ? 'أقسام المتجر' : 'أقسام الإعدادات') : group === 'store' ? 'Store sections' : 'Settings sections'}
      className="glass-card rounded-3xl p-2 flex gap-2 overflow-x-auto max-w-full"
    >
      {TABS[group].map((tab) => {
        const active = isActive(tab);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={active ? 'page' : undefined}
            className={`flex-1 min-w-[7.5rem] min-h-11 px-4 py-2.5 rounded-2xl flex items-center justify-center text-center text-sm font-bold transition-all border whitespace-nowrap ${
              active
                ? 'bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/15 text-white border-cyan-400/40 shadow-[0_0_24px_rgba(0,217,255,0.16)]'
                : 'bg-transparent text-slate-300 border-transparent hover:bg-white/5 hover:text-white'
            }`}
          >
            {isAr ? tab.labelAr : tab.labelEn}
          </Link>
        );
      })}
    </nav>
  );
}
