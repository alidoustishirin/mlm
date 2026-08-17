export function GraphLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-black/5 bg-surface px-4 py-2.5 text-xs text-ink-muted">
      <span className="font-medium text-ink">راهنما:</span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full ring-2 ring-status-active" /> فعال
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full ring-2 ring-status-transferred" /> منتقل‌شده (خط اتصال خط‌چین)
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full ring-2 ring-status-blocked" /> مسدود
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-6 rounded border border-dashed border-ink-faint/60" /> نُد مرزی رو به بالا (بدون دیتای مالی)
      </span>
    </div>
  );
}
