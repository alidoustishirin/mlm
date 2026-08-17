import { NodeStatusBadge } from './NodeStatusBadge';
import { ROLE_LABELS_FA } from '@/types/network';
import { formatJalaliDate } from '@/lib/jalali';
import type { NodeDetail } from '@/types/network';

export function NodeDetailHeader({ node }: { node: NodeDetail }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-600">
        {node.firstName.charAt(0)}
        {node.lastName.charAt(0)}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base font-semibold text-ink">
          {node.firstName} {node.lastName}
        </h2>
        <p className="text-sm text-ink-muted">{ROLE_LABELS_FA[node.role]}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <NodeStatusBadge status={node.status} />
          <span className="text-xs text-ink-faint">تاریخ ورود به شبکه: {formatJalaliDate(node.joinedAtISO)}</span>
        </div>
      </div>
    </div>
  );
}
