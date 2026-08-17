export function GraphErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex h-[640px] w-full flex-col items-center justify-center gap-4 rounded-2xl border border-status-blocked/20 bg-status-blocked/5 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-status-blocked/10 text-xl text-status-blocked">!</div>
      <div>
        <p className="text-sm font-semibold text-ink">نمایش شبکه با مشکل مواجه شد</p>
        <p className="mt-1 text-sm text-ink-muted">{message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-status-blocked px-4 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        تلاش دوباره
      </button>
    </div>
  );
}
