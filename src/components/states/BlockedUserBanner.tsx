export function BlockedUserBanner() {
  return (
    <div className="flex flex-wrap items-start gap-3 rounded-xl border border-status-blocked/20 bg-status-blocked/5 px-4 py-3">
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-status-blocked/15 text-xs font-bold text-status-blocked">
        !
      </div>
      <div className="text-sm">
        <p className="font-semibold text-status-blocked">حساب شما مسدود شده است</p>
        <p className="mt-0.5 text-ink-muted">
          محاسبه‌ی کارمزد شما همچنان ادامه دارد، اما امکان برداشت وجه تا رفع مسدودیت قفل است.
        </p>
      </div>
    </div>
  );
}
