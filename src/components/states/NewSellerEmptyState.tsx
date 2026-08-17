export function NewSellerEmptyState() {
  return (
    <div className="flex h-[640px] w-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-black/10 bg-surface-subtle p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-600">
        شما
      </div>
      <div className="max-w-sm">
        <p className="text-sm font-semibold text-ink">هنوز زیرمجموعه‌ای در شبکه‌ی شما ثبت نشده</p>
        <p className="mt-1 text-sm text-ink-muted">
          به محض اینکه اولین بازاریاب را دعوت و در شبکه‌ی خود ثبت کنید، درخت شبکه‌ی شما اینجا نمایش داده می‌شود.
        </p>
      </div>
    </div>
  );
}
