import { Tooltip } from '@/components/ui/Tooltip';
import { toPersianDigits } from '@/lib/formatNumber';
import type { NodeDetail } from '@/types/network';

export function NodePerformanceSection({ node }: { node: NodeDetail }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-black/5 bg-surface-subtle p-3">
        <p className="text-xs text-ink-muted">عملکرد فردی</p>
        <Tooltip label={node.directSales.amount.fullDigitsLabel}>
          <p className="mt-1 text-sm font-semibold text-ink">{node.directSales.amount.displayLabel}</p>
        </Tooltip>
        <p className="mt-0.5 text-xs text-ink-faint">{toPersianDigits(node.directSales.count)} فروش مستقیم</p>
      </div>
      <div className="rounded-xl border border-black/5 bg-surface-subtle p-3">
        <p className="text-xs text-ink-muted">عملکرد تیمی</p>
        <Tooltip label={node.teamSales.amount.fullDigitsLabel}>
          <p className="mt-1 text-sm font-semibold text-ink">{node.teamSales.amount.displayLabel}</p>
        </Tooltip>
        <p className="mt-0.5 text-xs text-ink-faint">مجموع فروش زیرمجموعه‌ها</p>
      </div>
    </div>
  );
}
