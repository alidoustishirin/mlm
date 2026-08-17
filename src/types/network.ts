export type Role =
  | 'chief_network_leader' // رهبر ارشد شبکه
  | 'growth_leader' // رهبر رشد
  | 'training_leader' // رهبر آموزش
  | 'sales_manager' // مدیر فروش
  | 'agent'; // بازاریاب (Agent/Seller)

export const ROLE_LABELS_FA: Record<Role, string> = {
  chief_network_leader: 'رهبر ارشد شبکه',
  growth_leader: 'رهبر رشد',
  training_leader: 'رهبر آموزش',
  sales_manager: 'مدیر فروش',
  agent: 'بازاریاب',
};

/**
 * وضعیت ارتباط نُد در شبکه. 'external_transfer' عمداً در این union نیست:
 * چنین نُدی اصلاً واکشی/رندر نمی‌شود (طبق الزام بخش ۲).
 */
export type NodeStatus = 'active' | 'internal_transfer' | 'blocked';

export type RiskLevel = 'safe' | 'warning' | 'alert';

export interface MoneyAmount {
  /** منبع حقیقت؛ به تومان */
  amountToman: number;
  /** برچسب خوانا برای نمایش، مثلا «۲.۱ میلیارد تومان» */
  displayLabel: string;
  /** عدد کامل با جداکننده هزارگان فارسی، برای tooltip */
  fullDigitsLabel: string;
}

export interface KpiBreakdown<T> {
  own: T;
  team: T;
  total: T;
}

export interface KpiSet {
  salesAmount: KpiBreakdown<MoneyAmount>;
  policiesIssued: KpiBreakdown<{ count: number; displayLabel: string }>;
  commissionReceived: KpiBreakdown<MoneyAmount>;
  /** لحظه‌ی آخرین به‌روزرسانی دیتا (ISO)، تا پایان روز گذشته */
  asOfISO: string;
}

export type PeriodScope =
  | { kind: 'all_time' }
  | { kind: 'year'; jalaliYear: number }
  | { kind: 'custom_range'; fromISO: string; toISO: string };

/** دوره‌ی «عملکرد ماهانه» -- معنای دقیق «ماه» را از config/business.ts (PERIOD_MODE) بخوان */
export type MonthlyPeriodScope = { kind: 'monthly_performance' };

export interface NetworkNodeSummary {
  id: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatarUrl?: string;
  status: NodeStatus;
  hasChildren: boolean;
  childrenCount?: number;
}

/**
 * پیش‌نمایش محدودِ رو به بالا (Parent). عمداً هیچ فیلد مالی/عملکردی ندارد
 * — نه فقط در UI، بلکه در همین شکل داده هم غایب است.
 */
export interface ParentPreview {
  id: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface NodeDetail extends NetworkNodeSummary {
  joinedAtISO: string;
  province?: string;
  city?: string;
  /** فقط برای role === 'sales_manager' معنادار است؛ برای سایرین absent/disabled */
  referralCode?: string;
  directSales: { count: number; amount: MoneyAmount };
  teamSales: { amount: MoneyAmount };
  /** نرخ نکول، 0..1 */
  nplRate: number;
  riskLevel: RiskLevel;
  currentMonthCommission: MoneyAmount;
  totalCommissionReceived: MoneyAmount;
  subNetworkCount: number;
}

export interface NetworkGraphResponse {
  parent: ParentPreview | null;
  self: NetworkNodeSummary;
  children: NetworkNodeSummary[];
}
