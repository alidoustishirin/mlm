'use client';

import { useReactFlow } from 'reactflow';

export function GraphToolbar({ selfPosition }: { selfPosition: { x: number; y: number } | null }) {
  const { zoomIn, zoomOut, setCenter, getZoom } = useReactFlow();

  return (
    <div className="flex items-center gap-1 rounded-xl border border-black/5 bg-surface p-1 shadow-sm">
      <button
        type="button"
        onClick={() => zoomIn()}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted"
        aria-label="بزرگ‌نمایی"
      >
        +
      </button>
      <button
        type="button"
        onClick={() => zoomOut()}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted"
        aria-label="کوچک‌نمایی"
      >
        −
      </button>
      <button
        type="button"
        onClick={() => selfPosition && setCenter(selfPosition.x + 110, selfPosition.y + 50, { zoom: Math.max(getZoom(), 0.9), duration: 400 })}
        className="flex h-8 items-center justify-center rounded-lg px-3 text-sm font-medium text-brand-600 hover:bg-brand-50"
      >
        بازگشت به من
      </button>
    </div>
  );
}
