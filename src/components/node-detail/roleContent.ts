import { isReferralLinkEligible, REFERRAL_DISABLED_TOOLTIP } from '@/config/roles';
import type { Role } from '@/types/network';

/**
 * سیاست نمایش محتوای کارت جزئیات نُد بر اساس نقش — منبع حقیقت متمرکز
 * به‌جای شرط‌های role === '...' پراکنده در JSX کامپوننت‌ها.
 */
export interface NodeDetailRolePolicy {
  referralLink: { enabled: boolean; disabledReason?: string };
}

export function getNodeDetailRolePolicy(role: Role): NodeDetailRolePolicy {
  const referralEnabled = isReferralLinkEligible(role);
  return {
    referralLink: {
      enabled: referralEnabled,
      disabledReason: referralEnabled ? undefined : REFERRAL_DISABLED_TOOLTIP,
    },
  };
}
