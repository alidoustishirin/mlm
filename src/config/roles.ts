import type { Role } from '@/types/network';

/**
 * منبع حقیقت متمرکز برای رفتار role-driven به‌جای شرط‌های پراکنده در JSX.
 * هر بخشی از UI که رفتارش به نقش بستگی دارد، باید از همین‌جا بخواند.
 */

/** فقط این نقش‌ها اجازه دارند لینک ریفرال فعال داشته باشند (بخش ۳) */
export const REFERRAL_LINK_ELIGIBLE_ROLES: Role[] = ['sales_manager'];

export function isReferralLinkEligible(role: Role): boolean {
  return REFERRAL_LINK_ELIGIBLE_ROLES.includes(role);
}

export const REFERRAL_DISABLED_TOOLTIP =
  'لینک ریفرال فقط برای نقش «مدیر فروش» فعال می‌شود.';
