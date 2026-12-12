import { useLocation, useNavigate } from 'react-router-dom';
import FilterSelect from '@/components/ui/FilterSelect';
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
  const navigate = useNavigate();

  const isActive = (tab: SectionTab) => {
    if (location.pathname !== tab.pathname) return false;
    if (!tab.hash) return true;
    return location.hash === tab.hash || (tab.hash === '#contact-payment' && !location.hash);
  };
  const current = TABS[group].find(isActive) ?? TABS[group][0];

  return (
    <div className="glass-card rounded-3xl p-3 sm:p-4">
      <div className="max-w-sm">
        <FilterSelect
          label={isAr ? (group === 'store' ? 'أقسام المتجر' : 'أقسام الإعدادات') : group === 'store' ? 'Store sections' : 'Settings sections'}
          value={current.to}
          onChange={(to) => navigate(to)}
          options={TABS[group].map((tab) => ({ value: tab.to, label: isAr ? tab.labelAr : tab.labelEn }))}
        />
      </div>
    </div>
  );
}
