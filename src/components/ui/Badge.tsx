import clsx from 'clsx';
import type { ReactNode } from 'react';

const TONES = {
  neutral: 'bg-surface-muted text-ink-muted',
  active: 'bg-status-active/10 text-status-active',
  transferred: 'bg-status-transferred/10 text-status-transferred',
  blocked: 'bg-status-blocked/10 text-status-blocked',
  safe: 'bg-risk-safe/10 text-risk-safe',
  warning: 'bg-risk-warning/10 text-risk-warning',
  alert: 'bg-risk-alert/10 text-risk-alert',
} as const;

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', TONES[tone])}>
      {children}
    </span>
  );
}
