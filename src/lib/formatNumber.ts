import type { MoneyAmount } from '@/types/network';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/** عدد صحیح با جداکننده‌ی هزارگان فارسی، مثلا «۱۲٬۳۴۰» */
export function formatPersianInt(value: number): string {
  return new Intl.NumberFormat('fa-IR').format(Math.round(value));
}

/**
 * خواناسازی مبالغ بزرگ به تومان: «۲.۱ میلیارد تومان»، «۴۵۰ میلیون تومان» و...
 * برای اعداد کوچک‌تر از هزار، همان عدد کامل با واحد «تومان» برگردانده می‌شود.
 */
export function formatCompactToman(amountToman: number): string {
  const abs = Math.abs(amountToman);
  const sign = amountToman < 0 ? '-' : '';

  if (abs >= 1_000_000_000) {
    const v = amountToman / 1_000_000_000;
    return `${sign}${toPersianDigits(trimDecimal(v))} میلیارد تومان`;
  }
  if (abs >= 1_000_000) {
    const v = amountToman / 1_000_000;
    return `${sign}${toPersianDigits(trimDecimal(v))} میلیون تومان`;
  }
  if (abs >= 1_000) {
    const v = amountToman / 1_000;
    return `${sign}${toPersianDigits(trimDecimal(v))} هزار تومان`;
  }
  return `${formatPersianInt(amountToman)} تومان`;
}

function trimDecimal(v: number): string {
  const rounded = Math.round(Math.abs(v) * 10) / 10;
  return (v < 0 ? -rounded : rounded).toFixed(rounded % 1 === 0 ? 0 : 1);
}

export function formatMoneyToman(amountToman: number): MoneyAmount {
  return {
    amountToman,
    displayLabel: formatCompactToman(amountToman),
    fullDigitsLabel: `${formatPersianInt(amountToman)} تومان`,
  };
}
