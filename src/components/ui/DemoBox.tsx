import type { ReactNode } from 'react';

export function DemoBox({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <div>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {description && <p className="text-xs text-ink-muted">{description}</p>}
      </div>
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-surface p-4">{children}</div>
    </div>
  );
}
