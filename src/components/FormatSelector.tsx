import { useLanguage } from '@/hooks/useLanguage';
import FilterSelect from '@/components/ui/FilterSelect';

const ids = ['comic', 'storyboard'] as const;

export default function FormatSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useLanguage();
  return (
    <div className="max-w-md">
      <FilterSelect
        label={t('summaryFormat')}
        value={value}
        onChange={onChange}
        options={ids.map((id) => ({ value: id, label: t('inquiryOption_' + id) }))}
      />
      <p className="mt-1.5 text-xs text-muted-foreground">{t('inquiryDescription_' + value)}</p>
    </div>
  );
}
