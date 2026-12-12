import { ChevronDown } from 'lucide-react';

export interface FilterSelectOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: FilterSelectOption[];
  onChange: (value: string) => void;
  className?: string;
}

/**
 * One tidy dropdown replacing rows of filter/option buttons.
 * Native <select> for reliable mobile behaviour, styled to the
 * Bubbleverse glass theme. Label is visible + programmatically linked.
 */
export default function FilterSelect({ label, value, options, onChange, className = '' }: FilterSelectProps) {
  const id = `filter-${label.replace(/\s+/g, '-').toLowerCase()}-${options[0]?.value ?? 'x'}`;
  return (
    <label htmlFor={id} className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span className="text-[11px] font-semibold text-muted-foreground">{label}</span>
      <span className="relative block">
        <select
          id={id}
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 min-h-[44px] w-full cursor-pointer appearance-none truncate rounded-2xl border border-white/10 bg-slate-950/75 ps-3 pe-8 text-[13px] sm:text-sm font-semibold text-foreground transition-colors hover:border-primary/50 focus:border-primary/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 [&>option]:bg-slate-950 [&>option]:text-foreground"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
      </span>
    </label>
  );
}
