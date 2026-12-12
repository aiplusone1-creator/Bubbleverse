import { useLanguage } from '@/hooks/useLanguage';
import FilterSelect from '@/components/ui/FilterSelect';

const ids = ['short', 'medium', 'epic'] as const;

export default function StoryLengthSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useLanguage();
  return (
    <div className="max-w-md">
      <FilterSelect
        label={t('summaryLength')}
        value={value}
        onChange={onChange}
        options={ids.map((id) => ({ value: id, label: `${t('inquiryOption_' + id)} — ${t('inquiryLength_' + id)}` }))}
      />
      <p className="mt-1.5 text-xs text-muted-foreground">{t('inquiryDescription_' + value)}</p>
    </div>
  );
}
