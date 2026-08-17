import type { KpiPeriod, KpiScope } from '@/types/api';
import { MockApiError } from '@/types/api';
import type {
  KpiSet,
  NetworkNodeSummary,
  NodeDetail,
  ParentPreview,
  Role,
} from '@/types/network';
import { DATA_FREEZE_HOUR, DATA_FREEZE_MINUTE, GRAPH } from '@/config/business';
import { formatMoneyToman } from '@/lib/formatNumber';
import { pick, randInt, seededRandom } from './mock/rng';
import { FIRST_NAMES, LAST_NAMES } from './mock/personas';
import {
  BLOCKED_DEMO_USER_ID,
  CURRENT_USER_ID,
  EMPTY_DEMO_USER_ID,
  ERROR_DEMO_PARENT_ID,
  ERROR_TRIGGER_CHILD_ID,
  LOAD_ERROR_ROOT_ID,
  getOrBuildChildIds,
  getOrBuildDetail,
  seedRootUser,
} from './mock/seed';

// ---- بذر سناریوهای اصلی (idempotent) --------------------------------------
seedRootUser(CURRENT_USER_ID, 'sales_manager', 'active', 5);
seedRootUser(EMPTY_DEMO_USER_ID, 'agent', 'active', 0);
seedRootUser(BLOCKED_DEMO_USER_ID, 'sales_manager', 'blocked', 3);
seedRootUser(ERROR_DEMO_PARENT_ID, 'sales_manager', 'active', 1);
seedRootUser(LOAD_ERROR_ROOT_ID, 'sales_manager', 'active', 4);

const NETWORK_LATENCY_MS = 450;

function delay<T>(value: T, ms: number = NETWORK_LATENCY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function toSummary(detail: NodeDetail): NetworkNodeSummary {
  const { id, firstName, lastName, role, avatarUrl, status, hasChildren, childrenCount } = detail;
  return { id, firstName, lastName, role, avatarUrl, status, hasChildren, childrenCount };
}

function depthOf(nodeId: string): number {
  return nodeId.split('-c').length - 1;
}

// ---- Parent (رو به بالا، محدود به یک لایه، بدون هیچ دیتای مالی) -----------
export async function getParent(nodeId: string): Promise<ParentPreview | null> {
  const rootScenarioIds: string[] = [CURRENT_USER_ID, EMPTY_DEMO_USER_ID, BLOCKED_DEMO_USER_ID, ERROR_DEMO_PARENT_ID, LOAD_ERROR_ROOT_ID];
  if (rootScenarioIds.includes(nodeId)) {
    const rand = seededRandom(`${nodeId}::parent`);
    const preview: ParentPreview = {
      id: `${nodeId}-parent`,
      firstName: pick(rand, FIRST_NAMES),
      lastName: pick(rand, LAST_NAMES),
      role: pick(rand, ['growth_leader', 'training_leader', 'chief_network_leader'] as Role[]),
    };
    return delay(preview);
  }
  // زیرمجموعه‌ها همیشه parent‌شان همان نُدی است که آن‌ها را واکشی کرده؛ در این mock فقط برای ریشه‌های سناریو لازم است
  return delay(null);
}

// ---- خود کاربر / یک نُد (خلاصه) --------------------------------------------
export async function getSelf(nodeId: string = CURRENT_USER_ID): Promise<NetworkNodeSummary> {
  const detail = getOrBuildDetail(nodeId, 0);
  return delay(toSummary(detail));
}

// ---- فرزندان یک نُد (Lazy Loading) -----------------------------------------
const errorDemoAttempts = new Map<string, number>();

export async function getChildren(
  nodeId: string,
  opts: { depth?: number } = {}
): Promise<NetworkNodeSummary[]> {
  if (nodeId === ERROR_TRIGGER_CHILD_ID) {
    const attempt = (errorDemoAttempts.get(nodeId) ?? 0) + 1;
    errorDemoAttempts.set(nodeId, attempt);
    await delay(null, 600);
    if (attempt < 2) {
      // اولین تلاش همیشه شکست می‌خورد تا رفتار Retry قابل نمایش باشد؛ تلاش دوم موفق است
      throw new MockApiError('network_error', 'خطا در واکشی زیرمجموعه‌ها. لطفا دوباره تلاش کنید.');
    }
  }

  const depth = depthOf(nodeId);
  const childIds = getOrBuildChildIds(nodeId, depth);
  const summaries = childIds.map((id) => toSummary(getOrBuildDetail(id, depth + 1)));
  return delay(summaries);
}

const loadErrorDemoAttempts = new Map<string, number>();

/** واکشی دسته‌ای چند لایه؛ برای بارگذاری اولیه‌ی گراف (initialFetchDepth لایه) استفاده می‌شود */
export async function getSubtree(
  rootId: string,
  depth: number = GRAPH.initialFetchDepth
): Promise<{ nodes: NetworkNodeSummary[]; edges: Array<{ parentId: string; childId: string }> }> {
  if (rootId === LOAD_ERROR_ROOT_ID) {
    const attempt = (loadErrorDemoAttempts.get(rootId) ?? 0) + 1;
    loadErrorDemoAttempts.set(rootId, attempt);
    if (attempt < 2) {
      await delay(null, 600);
      throw new MockApiError('network_error', 'دریافت اطلاعات شبکه با خطا مواجه شد.');
    }
  }

  const nodes: NetworkNodeSummary[] = [];
  const edges: Array<{ parentId: string; childId: string }> = [];

  function walk(nodeId: string, remainingDepth: number) {
    const nodeDepth = depthOf(nodeId);
    const childIds = remainingDepth > 0 ? getOrBuildChildIds(nodeId, nodeDepth) : [];
    for (const childId of childIds) {
      const detail = getOrBuildDetail(childId, nodeDepth + 1);
      nodes.push(toSummary(detail));
      edges.push({ parentId: nodeId, childId });
      if (remainingDepth > 1) walk(childId, remainingDepth - 1);
    }
  }

  walk(rootId, depth);
  return delay({ nodes, edges }, 700);
}

// ---- جزئیات کامل یک نُد (برای Pop-up) --------------------------------------
export async function getNode(nodeId: string): Promise<NodeDetail> {
  const detail = getOrBuildDetail(nodeId, depthOf(nodeId));
  return delay(detail, 350);
}

// ---- جستجوی نام در شبکه ----------------------------------------------------
export interface NodeSearchResult {
  node: NetworkNodeSummary;
  ancestorIds: string[];
}

export async function searchNodes(rootId: string, query: string): Promise<NodeSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return delay([], 0);

  const results: NodeSearchResult[] = [];
  const MAX_VISITED = 3000;
  let visited = 0;

  function walk(nodeId: string, ancestorIds: string[]) {
    if (visited >= MAX_VISITED) return;
    const depth = depthOf(nodeId);
    const childIds = getOrBuildChildIds(nodeId, depth);
    for (const childId of childIds) {
      visited++;
      if (visited > MAX_VISITED) return;
      const detail = getOrBuildDetail(childId, depth + 1);
      const fullName = `${detail.firstName} ${detail.lastName}`;
      if (fullName.includes(trimmed)) {
        results.push({ node: toSummary(detail), ancestorIds: [...ancestorIds, nodeId] });
      }
      if (results.length < 50) walk(childId, [...ancestorIds, nodeId]);
    }
  }

  walk(rootId, []);
  return delay(results, 500);
}

// ---- KPI ها ------------------------------------------------------------
function periodDurationDays(period: KpiPeriod): number {
  if (period.kind === 'monthly_performance') return 30;
  if (period.kind === 'all_time') return 365 * 3;
  if (period.kind === 'year') return 365;
  const from = new Date(period.fromISO).getTime();
  const to = new Date(period.toISO).getTime();
  return Math.max(1, Math.round((to - from) / 86_400_000));
}

function lastFreezeInstant(): Date {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  d.setHours(DATA_FREEZE_HOUR, DATA_FREEZE_MINUTE, 0, 0);
  return d;
}

export async function getKpis(scope: KpiScope, period: KpiPeriod): Promise<KpiSet> {
  const rand = seededRandom(`${scope.userId}::kpi::${JSON.stringify(period)}`);
  const scale = periodDurationDays(period) / 30;

  const dailyOwnSales = randInt(rand, 2, 40) * 1_000_000;
  const dailyTeamSales = randInt(rand, 5, 200) * 1_000_000;
  const ownSales = Math.round(dailyOwnSales * scale);
  const teamSales = Math.round(dailyTeamSales * scale);

  const ownPolicies = Math.max(0, Math.round(randInt(rand, 1, 5) * scale));
  const teamPolicies = Math.max(0, Math.round(randInt(rand, 3, 30) * scale));

  const ownCommission = Math.round(ownSales * 0.08);
  const teamCommission = Math.round(teamSales * 0.04);

  return delay(
    {
      salesAmount: {
        own: formatMoneyToman(ownSales),
        team: formatMoneyToman(teamSales),
        total: formatMoneyToman(ownSales + teamSales),
      },
      policiesIssued: {
        own: { count: ownPolicies, displayLabel: String(ownPolicies) },
        team: { count: teamPolicies, displayLabel: String(teamPolicies) },
        total: { count: ownPolicies + teamPolicies, displayLabel: String(ownPolicies + teamPolicies) },
      },
      commissionReceived: {
        own: formatMoneyToman(ownCommission),
        team: formatMoneyToman(teamCommission),
        total: formatMoneyToman(ownCommission + teamCommission),
      },
      asOfISO: lastFreezeInstant().toISOString(),
    },
    500
  );
}

// ---- کمکی‌های سناریوی صفحه‌ی /states ---------------------------------------
export {
  CURRENT_USER_ID,
  EMPTY_DEMO_USER_ID,
  BLOCKED_DEMO_USER_ID,
  ERROR_DEMO_PARENT_ID,
  ERROR_TRIGGER_CHILD_ID,
  LOAD_ERROR_ROOT_ID,
};
