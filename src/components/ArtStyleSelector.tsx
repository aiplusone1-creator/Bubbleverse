import { useLanguage } from '@/hooks/useLanguage';
import { useState } from 'react';
import FilterSelect from '@/components/ui/FilterSelect';

interface ArtStyle {
  id: string;
  name: string;
  preview: string;
}

const artStyles: ArtStyle[] = [
  { id: 'disney', name: 'Disney 3D', preview: '🏰' },
  { id: 'pixar', name: 'Pixar-esque', preview: '🎬' },
  { id: 'watercolor', name: 'Watercolor', preview: '🎨' },
  { id: 'anime', name: 'Anime', preview: '✨' },
  { id: 'realistic', name: 'Realistic', preview: '📷' },
  { id: 'comic', name: 'Comic Book', preview: '💥' },
  { id: 'pastel', name: 'Pastel', preview: '🌸' },
  { id: 'horror', name: 'Spooky', preview: '👻' },
];

interface ArtStyleSelectorProps {
  value: string;
  customStyle: string;
  onChange: (value: string) => void;
  onCustomStyleChange: (value: string) => void;
}

const ArtStyleSelector = ({ value, customStyle, onChange, onCustomStyleChange }: ArtStyleSelectorProps) => {
  const [showCustomInput, setShowCustomInput] = useState(value === 'custom');

  const handleStyleSelect = (styleId: string) => {
    if (styleId === 'custom') {
      setShowCustomInput(true);
    } else {
      setShowCustomInput(false);
      onCustomStyleChange('');
    }
    onChange(styleId);
  };

  const { t } = useLanguage();
  return (
    <div className="space-y-3">
      <div className="max-w-md">
        <FilterSelect
          label={t('summaryStyle')}
          value={value}
          onChange={handleStyleSelect}
          options={[
            ...artStyles.map((style) => ({ value: style.id, label: t('inquiryOption_' + style.id) })),
            { value: 'custom', label: t('inquiryOption_custom') },
          ]}
        />
      </div>
      {showCustomInput && (
        <input
          type="text"
          aria-label={t('inquiryArtCustom')} placeholder={t('inquiryArtCustom')} maxLength={300}
          value={customStyle}
          onChange={(e) => onCustomStyleChange(e.target.value)}
          className="h-11 w-full max-w-md bg-muted/30 border border-border rounded-xl px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-secondary/50"
        />
      )}
    </div>
  );
};

export default ArtStyleSelector;
