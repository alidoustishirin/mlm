'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import clsx from 'clsx';
import { ROLE_LABELS_FA } from '@/types/network';
import type { NetworkNodeSummary } from '@/types/network';

export interface NetworkNodeData {
  summary: NetworkNodeSummary;
  isSelf: boolean;
  isLoading: boolean;
  hasError: boolean;
  isExpanded: boolean;
  isFocused: boolean;
  onToggle: (id: string) => void;
  onOpenDetail: (id: string) => void;
}

const STATUS_RING: Record<string, string> = {
  active: 'ring-status-active',
  internal_transfer: 'ring-status-transferred',
  blocked: 'ring-status-blocked',
};

function initials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`;
}

function NetworkNodeInner({ data }: NodeProps<NetworkNodeData>) {
  const { summary, isSelf, isLoading, hasError, isExpanded, isFocused, onToggle, onOpenDetail } = data;
  const isBlocked = summary.status === 'blocked';
  const isTransferred = summary.status === 'internal_transfer';

  return (
    <div
      className={clsx(
        'w-[220px] rounded-2xl border bg-surface p-3 shadow-sm transition-shadow',
        isSelf ? 'border-brand-500 shadow-md' : 'border-black/5',
        !isSelf && 'cursor-pointer hover:shadow-md',
        isFocused && 'ring-4 ring-brand-400/40'
      )}
      onClick={() => {
        if (!isSelf) onOpenDetail(summary.id);
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-ink-faint" />
      <div className="flex items-center gap-3">
        <div
          className={clsx(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600 ring-2',
            STATUS_RING[summary.status]
          )}
        >
          {initials(summary.firstName, summary.lastName)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">
            {summary.firstName} {summary.lastName}
          </p>
          <p className="truncate text-xs text-ink-muted">{ROLE_LABELS_FA[summary.role]}</p>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1.5">
        {isBlocked && (
          <span className="inline-flex items-center gap-1 rounded-full bg-status-blocked/10 px-2 py-0.5 text-[11px] font-medium text-status-blocked">
            مسدود
          </span>
        )}
        {isTransferred && (
          <span className="inline-flex items-center gap-1 rounded-full bg-status-transferred/10 px-2 py-0.5 text-[11px] font-medium text-status-transferred">
            منتقل‌شده
          </span>
        )}
        {isSelf && (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-600">
            شما
          </span>
        )}
      </div>

      {summary.hasChildren && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(summary.id);
          }}
          disabled={isLoading}
          className={clsx(
            'mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-medium transition-colors',
            hasError
              ? 'border-status-blocked/30 text-status-blocked hover:bg-status-blocked/5'
              : 'border-black/10 text-ink-muted hover:bg-surface-muted'
          )}
        >
          {isLoading && <span className="h-3 w-3 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />}
          {!isLoading && hasError && <>خطا در بارگذاری — تلاش دوباره</>}
          {!isLoading && !hasError && (isExpanded ? 'جمع کردن زیرمجموعه' : `نمایش زیرمجموعه (${summary.childrenCount ?? ''})`)}
        </button>
      )}

      <Handle type="source" position={Position.Bottom} className="!bg-ink-faint" />
    </div>
  );
}

export const NetworkNode = memo(NetworkNodeInner);
