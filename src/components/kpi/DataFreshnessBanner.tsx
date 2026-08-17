import { formatJalaliDateTime } from '@/lib/jalali';

export function DataFreshnessBanner({ asOfISO }: { asOfISO: string | null }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-brand-50 px-4 py-2.5 text-sm text-brand-600">
      <span className="font-medium">این اطلاعات به‌صورت لحظه‌ای (Real-time) نیست</span>
      <span className="text-brand-500">
        و تا پایان روز گذشته (۲۳:۵۹) به‌روزرسانی شده است.
        {asOfISO && <> آخرین به‌روزرسانی: {formatJalaliDateTime(asOfISO)}</>}
      </span>
    </div>
  );
}
