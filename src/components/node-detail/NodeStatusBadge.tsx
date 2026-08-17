import { Badge } from '@/components/ui/Badge';
import type { NodeStatus } from '@/types/network';

const LABELS: Record<NodeStatus, string> = {
  active: 'فعال',
  internal_transfer: 'منتقل‌شده',
  blocked: 'مسدود',
};

const TONES: Record<NodeStatus, 'active' | 'transferred' | 'blocked'> = {
  active: 'active',
  internal_transfer: 'transferred',
  blocked: 'blocked',
};

export function NodeStatusBadge({ status }: { status: NodeStatus }) {
  return <Badge tone={TONES[status]}>{LABELS[status]}</Badge>;
}
