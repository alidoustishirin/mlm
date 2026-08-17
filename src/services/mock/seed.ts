import type { NodeDetail, NodeStatus, Role } from '@/types/network';
import { resolveRiskLevel } from '@/config/business';
import { formatMoneyToman } from '@/lib/formatNumber';
import { FIRST_NAMES, LAST_NAMES, PROVINCES_CITIES } from './personas';
import { pick, randInt, seededRandom } from './rng';

export const CURRENT_USER_ID = 'me';
export const EMPTY_DEMO_USER_ID = 'me-empty';
export const BLOCKED_DEMO_USER_ID = 'me-blocked';
export const ERROR_DEMO_PARENT_ID = 'me-error-demo';
/** فرزند اول این ریشه به‌عمد خطای واکشی می‌دهد (نگاه کن به network.mock.ts -> getChildren) */
export const ERROR_TRIGGER_CHILD_ID = `${ERROR_DEMO_PARENT_ID}-c0`;
/** بارگذاری اولیه‌ی گراف این ریشه بار اول با خطا مواجه می‌شود (نگاه کن به network.mock.ts -> getSubtree) */
export const LOAD_ERROR_ROOT_ID = 'me-load-error';

const LOWER_ROLES: Role[] = ['agent', 'agent', 'agent', 'sales_manager'];
const UPPER_ROLES: Role[] = ['sales_manager', 'growth_leader', 'training_leader'];

function roleForDepth(rand: () => number, depth: number): Role {
  if (depth <= 1) return pick(rand, UPPER_ROLES);
  return pick(rand, LOWER_ROLES);
}

function statusForNode(rand: () => number): NodeStatus {
  const r = rand();
  if (r < 0.82) return 'active';
  if (r < 0.93) return 'internal_transfer';
  return 'blocked';
}

/** با احتمال کم، یک زیرمجموعه اصلا از شبکه خارج شده (External Transfer) و نباید تولید/رندر شود */
function isExternallyTransferredOut(rand: () => number): boolean {
  return rand() < 0.04;
}

function randomJoinedAtISO(rand: () => number): string {
  const daysAgo = randInt(rand, 10, 1500);
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

function buildDetail(id: string, depthFromRoot: number, forcedRole?: Role, forcedStatus?: NodeStatus): NodeDetail {
  const rand = seededRandom(id);
  const firstName = pick(rand, FIRST_NAMES);
  const lastName = pick(rand, LAST_NAMES);
  const role = forcedRole ?? roleForDepth(rand, depthFromRoot);
  const status = forcedStatus ?? statusForNode(rand);
  const { province, city } = pick(rand, PROVINCES_CITIES);

  const directSalesAmount = randInt(rand, 0, 900) * 1_000_000;
  const teamSalesAmount = directSalesAmount + randInt(rand, 0, 5000) * 1_000_000;
  const nplRate = Math.round(rand() * 30) / 100;
  const totalCommission = randInt(rand, 0, 800) * 1_000_000;
  const currentMonthCommission = Math.min(totalCommission, randInt(rand, 0, 120) * 1_000_000);

  const childCount = depthFromRoot > 40 ? 0 : randInt(rand, 0, 6);

  return {
    id,
    firstName,
    lastName,
    role,
    status,
    hasChildren: childCount > 0,
    childrenCount: childCount,
    joinedAtISO: randomJoinedAtISO(rand),
    province,
    city,
    referralCode: role === 'sales_manager' ? `PBI-${id.slice(-6).toUpperCase()}` : undefined,
    directSales: { count: randInt(rand, 0, 40), amount: formatMoneyToman(directSalesAmount) },
    teamSales: { amount: formatMoneyToman(teamSalesAmount) },
    nplRate,
    riskLevel: resolveRiskLevel(nplRate),
    currentMonthCommission: formatMoneyToman(currentMonthCommission),
    totalCommissionReceived: formatMoneyToman(totalCommission),
    subNetworkCount: childCount === 0 ? 0 : randInt(rand, childCount, childCount * 12),
  };
}

const detailCache = new Map<string, NodeDetail>();
const childIdsCache = new Map<string, string[]>();

export function getOrBuildDetail(id: string, depthFromRoot: number, forcedRole?: Role, forcedStatus?: NodeStatus): NodeDetail {
  const cached = detailCache.get(id);
  if (cached) return cached;
  const detail = buildDetail(id, depthFromRoot, forcedRole, forcedStatus);
  detailCache.set(id, detail);
  return detail;
}

/** لیست idهای فرزندانِ یک نُد را به‌صورت قطعی (deterministic) تولید می‌کند؛ برخی به‌عمد حذف می‌شوند (External Transfer) */
export function getOrBuildChildIds(parentId: string, parentDepth: number, childCountOverride?: number): string[] {
  const cached = childIdsCache.get(parentId);
  if (cached) return cached;

  const rand = seededRandom(`${parentId}::children`);
  const parentDetail = detailCache.get(parentId);
  const count = childCountOverride ?? parentDetail?.childrenCount ?? randInt(rand, 0, 6);

  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    const isProtectedErrorDemoChild = parentId === ERROR_DEMO_PARENT_ID && i === 0;
    if (!isProtectedErrorDemoChild && isExternallyTransferredOut(rand)) continue; // این زیرمجموعه از شبکه خارج شده؛ اصلا رندر نمی‌شود
    ids.push(`${parentId}-c${i}`);
  }
  childIdsCache.set(parentId, ids);

  ids.forEach((childId, i) => {
    getOrBuildDetail(childId, parentDepth + 1);
  });

  return ids;
}

export function seedRootUser(id: string, role: Role, status: NodeStatus, childrenCount: number): NodeDetail {
  if (detailCache.has(id)) return detailCache.get(id)!;
  const base = buildDetail(id, 0, role, status);
  const detail: NodeDetail = { ...base, hasChildren: childrenCount > 0, childrenCount };
  detailCache.set(id, detail);
  return detail;
}

