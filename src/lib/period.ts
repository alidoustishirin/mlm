import { PERIOD_MODE } from '@/config/business';

/**
 * برچسب دقیق بازه‌ی «عملکرد ماهانه» — عمداً از واژه‌ی مبهم «ماه گذشته» استفاده نمی‌کند
 * چون معنای «ماه» بین ماه تقویمی و ۳۰ روز گذشته در داکیومنت‌ها متناقض بود (بخش ۱).
 */
export function getMonthlyPeriodLabel(): string {
  return PERIOD_MODE === 'last_30_days' ? '۳۰ روز گذشته' : 'ماه جاری (تقویمی)';
}
