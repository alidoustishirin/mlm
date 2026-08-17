import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import { toPersianDigits } from './formatNumber';

dayjs.extend(jalaliday);

/** تاریخ شمسی خوانا، مثلا «۱۲ مرداد ۱۴۰۴» */
export function formatJalaliDate(iso: string): string {
  const label = dayjs(iso).calendar('jalali').locale('fa').format('D MMMM YYYY');
  return toPersianDigits(label);
}

/** تاریخ و ساعت شمسی، مثلا «۱۲ مرداد ۱۴۰۴ - ۲۳:۵۹» */
export function formatJalaliDateTime(iso: string): string {
  const label = dayjs(iso).calendar('jalali').locale('fa').format('D MMMM YYYY - HH:mm');
  return toPersianDigits(label);
}
