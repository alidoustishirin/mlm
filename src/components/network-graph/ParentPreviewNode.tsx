'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { ROLE_LABELS_FA } from '@/types/network';
import type { ParentPreview } from '@/types/network';

export interface ParentPreviewNodeData {
  parent: ParentPreview;
}

function ParentPreviewNodeInner({ data }: NodeProps<ParentPreviewNodeData>) {
  const { parent } = data;
  return (
    <div className="w-[220px] rounded-2xl border border-dashed border-ink-faint/60 bg-surface-subtle p-3 opacity-90">
      <p className="mb-1 text-[11px] font-medium text-ink-faint">دید محدود رو به بالا</p>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-ink-muted">
          {parent.firstName.charAt(0)}
          {parent.lastName.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink-muted">
            {parent.firstName} {parent.lastName}
          </p>
          <p className="truncate text-xs text-ink-faint">{ROLE_LABELS_FA[parent.role]}</p>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-ink-faint" />
    </div>
  );
}

export const ParentPreviewNode = memo(ParentPreviewNodeInner);
