import { Card } from '@/components/ui/Card';
import { Tooltip } from '@/components/ui/Tooltip';
import { toPersianDigits } from '@/lib/formatNumber';
import type { KpiBreakdown, MoneyAmount } from '@/types/network';

type CountValue = { count: number; displayLabel: string };

interface KpiCardProps {
  title: string;
  icon?: React.ReactNode;
  breakdown: KpiBreakdown<MoneyAmount> | KpiBreakdown<CountValue>;
}

function isMoney(v: MoneyAmount | CountValue): v is MoneyAmount {
  return 'amountToman' in v;
}

function Row({ label, value }: { label: string; value: MoneyAmount | CountValue }) {
  const display = isMoney(value) ? value.displayLabel : toPersianDigits(value.displayLabel);
  const full = isMoney(value) ? value.fullDigitsLabel : null;

  const valueSpan = <span className="text-sm font-semibold text-ink">{display}</span>;

  return (
    <div className="flex items-baseline justify-between py-1.5">
      <span className="text-sm text-ink-muted">{label}</span>
      {full ? <Tooltip label={full}>{valueSpan}</Tooltip> : valueSpan}
    </div>
  );
}

export function KpiCard({ title, breakdown }: KpiCardProps) {
  return (
    <Card>
      <h3 className="mb-2 text-sm font-medium text-ink-muted">{title}</h3>
      <div className="divide-y divide-black/5">
        <Row label="خود فرد" value={breakdown.own} />
        <Row label="مجموع زیرمجموعه‌ها" value={breakdown.team} />
        <Row label="کل" value={breakdown.total} />
      </div>
    </Card>
  );
}
