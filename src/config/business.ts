import type { RiskLevel } from '@/types/network';

/**
 * معنای «ماه» در محاسبه‌ی «عملکرد ماهانه» (بخش ۱ کارت‌های KPI).
 * داکیومنت‌های کسب‌وکار در این باره متناقض‌اند (ماه تقویمی شمسی در برابر ۳۰ روز گذشته).
 * تا تصمیم نهایی تیم محصول، این ثابت تنها منبع حقیقت است؛ UI برچسب را از همین می‌خواند
 * (نگاه کن به src/lib/period.ts -> getMonthlyPeriodLabel).
 * TBD: کدام حالت درست است؟
 */
export const PERIOD_MODE: 'calendar_month' | 'last_30_days' = 'last_30_days';

/**
 * آستانه‌های نرخ نکول (NPL) برای تعیین سطح ریسک.
 * مقادیر فعلاً placeholder و TBD هستند — باید توسط تیم ریسک/اعتبارسنجی تأیید شوند.
 * مقیاس: نسبت 0..1
 */
export const RISK_THRESHOLDS: { safeMax: number; warningMax: number } = {
  safeMax: 0.05, // TBD
  warningMax: 0.15, // TBD — بالاتر از این مقدار => 'alert'
};

export function resolveRiskLevel(nplRate: number): RiskLevel {
  if (nplRate <= RISK_THRESHOLDS.safeMax) return 'safe';
  if (nplRate <= RISK_THRESHOLDS.warningMax) return 'warning';
  return 'alert';
}

export const GRAPH = {
  /** تعداد لایه‌هایی که در واکشی اولیه رو به پایین رندر می‌شود */
  initialFetchDepth: 3,
  /** تعداد لایه‌های اضافه‌ای که با هر Expand واکشی می‌شود */
  depthPerExpand: 2, // TBD
  /** سقف کل عمق قابل واکشی در یک نشست (برای جلوگیری از واکشی بی‌رویه) */
  maxFetchDepth: 12, // TBD
  /** از این تعداد نُد رندرشده به بعد، culling سخت‌گیرانه‌تر (viewport-only) فعال می‌شود */
  virtualizationNodeThreshold: 500,
} as const;

/** ساعتی که دیتای روزانه در آن قفل/نهایی می‌شود (نه real-time) */
export const DATA_FREEZE_HOUR = 23;
export const DATA_FREEZE_MINUTE = 59;
