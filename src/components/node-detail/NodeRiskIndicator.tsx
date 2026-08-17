'use client';

import { RadialBar, RadialBarChart, PolarAngleAxis } from 'recharts';
import { Tooltip } from '@/components/ui/Tooltip';
import { toPersianDigits } from '@/lib/formatNumber';
import type { RiskLevel } from '@/types/network';

const RISK_META: Record<RiskLevel, { label: string; color: string; note: string }> = {
  safe: { label: 'امن', color: '#1f9d5c', note: 'نرخ نکول این نُد در محدوده‌ی معمول قرار دارد.' },
  warning: {
    label: 'هشدار',
    color: '#c48a1e',
    note: 'نرخ نکول این نُد کمی بالاتر از حد معمول است؛ صرفا جهت اطلاع شماست.',
  },
  alert: {
    label: 'اخطار',
    color: '#d0384e',
    note: 'نرخ نکول این نُد بالاست؛ پیشنهاد می‌شود وضعیت را پیگیری کنید.',
  },
};

export function NodeRiskIndicator({ nplRate, riskLevel }: { nplRate: number; riskLevel: RiskLevel }) {
  const meta = RISK_META[riskLevel];
  const percent = Math.round(nplRate * 100);
  const chartData = [{ value: percent, fill: meta.color }];

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-20 w-20 shrink-0">
        <RadialBarChart
          width={80}
          height={80}
          cx={40}
          cy={40}
          innerRadius={28}
          outerRadius={38}
          barSize={8}
          data={chartData}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar background dataKey="value" cornerRadius={8} />
        </RadialBarChart>
        <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink">
          {toPersianDigits(percent)}٪
        </div>
      </div>
      <div>
        <Tooltip label={meta.note}>
          <span
            className="inline-flex cursor-default items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
            style={{ backgroundColor: `${meta.color}1a`, color: meta.color }}
          >
            نرخ نکول: {meta.label}
          </span>
        </Tooltip>
        <p className="mt-1 max-w-[220px] text-xs text-ink-faint">{meta.note}</p>
      </div>
    </div>
  );
}
