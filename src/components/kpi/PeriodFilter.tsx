'use client';

import { toPersianDigits } from '@/lib/formatNumber';
import type { PeriodScope } from '@/types/network';

const CURRENT_JALALI_YEAR = 1404; // TBD: بهتر است از dayjs محاسبه شود؛ در این پروتوتایپ ثابت است

interface PeriodFilterProps {
  value: PeriodScope;
  onChange: (scope: PeriodScope) => void;
}

const TAB_BUTTON = 'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors';

export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 rounded-xl bg-surface-muted p-1">
        <button
          type="button"
          onClick={() => onChange({ kind: 'year', jalaliYear: CURRENT_JALALI_YEAR })}
          className={`${TAB_BUTTON} ${value.kind === 'year' ? 'bg-surface text-brand-600 shadow-sm' : 'text-ink-muted'}`}
        >
          سال
        </button>
        <button
          type="button"
          onClick={() => onChange({ kind: 'all_time' })}
          className={`${TAB_BUTTON} ${value.kind === 'all_time' ? 'bg-surface text-brand-600 shadow-sm' : 'text-ink-muted'}`}
        >
          کل مدت فعالیت
        </button>
        <button
          type="button"
          onClick={() => {
            const now = new Date();
            const monthAgo = new Date();
            monthAgo.setDate(now.getDate() - 30);
            onChange({ kind: 'custom_range', fromISO: monthAgo.toISOString(), toISO: now.toISOString() });
          }}
          className={`${TAB_BUTTON} ${value.kind === 'custom_range' ? 'bg-surface text-brand-600 shadow-sm' : 'text-ink-muted'}`}
        >
          بازه دلخواه
        </button>
      </div>

      {value.kind === 'year' && (
        <select
          className="rounded-lg border border-black/10 bg-surface px-3 py-1.5 text-sm"
          value={value.jalaliYear}
          onChange={(e) => onChange({ kind: 'year', jalaliYear: Number(e.target.value) })}
        >
          {[CURRENT_JALALI_YEAR, CURRENT_JALALI_YEAR - 1, CURRENT_JALALI_YEAR - 2].map((y) => (
            <option key={y} value={y}>
              {toPersianDigits(y)}
            </option>
          ))}
        </select>
      )}

      {value.kind === 'custom_range' && (
        <div className="flex items-center gap-2 text-sm text-ink-muted">
          <input
            type="date"
            className="rounded-lg border border-black/10 bg-surface px-2 py-1.5"
            value={value.fromISO.slice(0, 10)}
            onChange={(e) => onChange({ kind: 'custom_range', fromISO: new Date(e.target.value).toISOString(), toISO: value.toISO })}
          />
          <span>تا</span>
          <input
            type="date"
            className="rounded-lg border border-black/10 bg-surface px-2 py-1.5"
            value={value.toISO.slice(0, 10)}
            onChange={(e) => onChange({ kind: 'custom_range', fromISO: value.fromISO, toISO: new Date(e.target.value).toISOString() })}
          />
        </div>
      )}
    </div>
  );
}
