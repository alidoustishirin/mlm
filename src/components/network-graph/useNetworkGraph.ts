'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hierarchy, tree } from 'd3-hierarchy';
import { getChildren, getParent, getSelf, getSubtree } from '@/services/network.mock';
import type { NetworkNodeSummary, ParentPreview } from '@/types/network';

const NODE_WIDTH = 220;
const H_GAP = 44;
const V_GAP = 150;

export interface LaidOutNode {
  id: string;
  summary: NetworkNodeSummary;
  x: number;
  y: number;
  isLoading: boolean;
  hasError: boolean;
  isExpanded: boolean; // یعنی زیرمجموعه‌هایش (در صورت وجود) نمایش داده می‌شوند
}

export interface LaidOutEdge {
  id: string;
  source: string;
  target: string;
  dashed: boolean; // منتقل‌شده (Internal Transfer)
}

interface NetworkGraphState {
  selfSummary: NetworkNodeSummary | null;
  parent: ParentPreview | null;
  nodesById: Map<string, NetworkNodeSummary>;
  childrenByParent: Map<string, string[]>;
  fetchedIds: Set<string>;
  collapsedIds: Set<string>;
  loadingIds: Set<string>;
  errorIds: Map<string, string>;
  rootLoading: boolean;
  rootError: string | null;
}

function cloneSet<T>(s: Set<T>): Set<T> {
  return new Set(s);
}
function cloneMap<K, V>(m: Map<K, V>): Map<K, V> {
  return new Map(m);
}

export function useNetworkGraph(rootId: string) {
  const [state, setState] = useState<NetworkGraphState>({
    selfSummary: null,
    parent: null,
    nodesById: new Map(),
    childrenByParent: new Map(),
    fetchedIds: new Set(),
    collapsedIds: new Set(),
    loadingIds: new Set(),
    errorIds: new Map(),
    rootLoading: true,
    rootError: null,
  });

  const loadInitial = useCallback(async () => {
    setState((s) => ({ ...s, rootLoading: true, rootError: null }));
    try {
      const [self, parent, subtree] = await Promise.all([
        getSelf(rootId),
        getParent(rootId),
        getSubtree(rootId),
      ]);

      setState((s) => {
        const nodesById = new Map(s.nodesById);
        nodesById.set(rootId, self);
        const childrenByParent = new Map(s.childrenByParent);
        const fetchedIds = cloneSet(s.fetchedIds);

        for (const n of subtree.nodes) nodesById.set(n.id, n);
        for (const e of subtree.edges) {
          const list = childrenByParent.get(e.parentId) ?? [];
          list.push(e.childId);
          childrenByParent.set(e.parentId, list);
          fetchedIds.add(e.parentId);
        }
        fetchedIds.add(rootId);

        return {
          ...s,
          selfSummary: self,
          parent,
          nodesById,
          childrenByParent,
          fetchedIds,
          rootLoading: false,
          rootError: null,
        };
      });
    } catch {
      setState((s) => ({ ...s, rootLoading: false, rootError: 'دریافت اطلاعات شبکه با خطا مواجه شد.' }));
    }
  }, [rootId]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const stateRef = useRef(state);
  stateRef.current = state;

  const expandNode = useCallback(async (nodeId: string) => {
    const alreadyFetched = stateRef.current.fetchedIds.has(nodeId);
    if (alreadyFetched) {
      setState((s) => {
        const collapsedIds = cloneSet(s.collapsedIds);
        collapsedIds.delete(nodeId);
        return { ...s, collapsedIds };
      });
      return;
    }

    setState((s) => {
      const loadingIds = cloneSet(s.loadingIds);
      loadingIds.add(nodeId);
      return { ...s, loadingIds };
    });

    try {
      const children = await getChildren(nodeId);
      setState((s) => {
        const nodesById = cloneMap(s.nodesById);
        for (const c of children) nodesById.set(c.id, c);
        const childrenByParent = cloneMap(s.childrenByParent);
        childrenByParent.set(nodeId, children.map((c) => c.id));
        const fetchedIds = cloneSet(s.fetchedIds);
        fetchedIds.add(nodeId);
        const loadingIds = cloneSet(s.loadingIds);
        loadingIds.delete(nodeId);
        const errorIds = cloneMap(s.errorIds);
        errorIds.delete(nodeId);
        return { ...s, nodesById, childrenByParent, fetchedIds, loadingIds, errorIds };
      });
    } catch {
      setState((s) => {
        const loadingIds = cloneSet(s.loadingIds);
        loadingIds.delete(nodeId);
        const errorIds = cloneMap(s.errorIds);
        errorIds.set(nodeId, 'واکشی زیرمجموعه‌ها با خطا مواجه شد.');
        return { ...s, loadingIds, errorIds };
      });
    }
  }, []);

  const collapseNode = useCallback((nodeId: string) => {
    setState((s) => {
      const collapsedIds = cloneSet(s.collapsedIds);
      collapsedIds.add(nodeId);
      return { ...s, collapsedIds };
    });
  }, []);

  const toggleNode = useCallback(
    (nodeId: string) => {
      const isFetched = state.fetchedIds.has(nodeId);
      const isCollapsed = state.collapsedIds.has(nodeId);
      if (isFetched && !isCollapsed) collapseNode(nodeId);
      else expandNode(nodeId);
    },
    [state.fetchedIds, state.collapsedIds, collapseNode, expandNode]
  );

  const expandPathTo = useCallback(
    async (ancestorIds: string[]) => {
      for (const id of ancestorIds) {
        // eslint-disable-next-line no-await-in-loop
        await expandNode(id);
      }
    },
    [expandNode]
  );

  // ---- محاسبه‌ی زیردرخت قابل مشاهده (با توجه به collapse/expand) ----------
  const { visibleNodeIds, visibleEdges } = useMemo(() => {
    const ids = new Set<string>();
    const edges: LaidOutEdge[] = [];
    if (!state.selfSummary) return { visibleNodeIds: ids, visibleEdges: edges };

    const queue = [rootId];
    ids.add(rootId);
    while (queue.length) {
      const current = queue.shift()!;
      if (state.collapsedIds.has(current)) continue;
      const childIds = state.childrenByParent.get(current) ?? [];
      for (const childId of childIds) {
        const child = state.nodesById.get(childId);
        if (!child) continue;
        ids.add(childId);
        edges.push({
          id: `${current}->${childId}`,
          source: current,
          target: childId,
          dashed: child.status === 'internal_transfer',
        });
        queue.push(childId);
      }
    }
    return { visibleNodeIds: ids, visibleEdges: edges };
  }, [state.nodesById, state.childrenByParent, state.collapsedIds, state.selfSummary, rootId]);

  // ---- layout با d3-hierarchy ------------------------------------------
  const laidOutNodes: LaidOutNode[] = useMemo(() => {
    if (!state.selfSummary) return [];

    interface HNode {
      id: string;
    }
    const childrenAccessor = (d: HNode): HNode[] => {
      if (state.collapsedIds.has(d.id)) return [];
      const childIds = state.childrenByParent.get(d.id) ?? [];
      return childIds.filter((id) => visibleNodeIds.has(id)).map((id) => ({ id }));
    };

    const root = hierarchy<HNode>({ id: rootId }, childrenAccessor);
    const layout = tree<HNode>().nodeSize([NODE_WIDTH + H_GAP, V_GAP]);
    layout(root);

    const result: LaidOutNode[] = [];
    root.each((d) => {
      const summary = state.nodesById.get(d.data.id);
      if (!summary) return;
      result.push({
        id: d.data.id,
        summary,
        x: d.x ?? 0,
        y: d.y ?? 0,
        isLoading: state.loadingIds.has(d.data.id),
        hasError: state.errorIds.has(d.data.id),
        isExpanded: state.fetchedIds.has(d.data.id) && !state.collapsedIds.has(d.data.id),
      });
    });
    return result;
  }, [state, visibleNodeIds, rootId]);

  return {
    selfSummary: state.selfSummary,
    parent: state.parent,
    rootLoading: state.rootLoading,
    rootError: state.rootError,
    reloadInitial: loadInitial,
    laidOutNodes,
    visibleEdges,
    toggleNode,
    expandNode,
    errorIds: state.errorIds,
    expandPathTo,
    totalMaterializedCount: state.nodesById.size,
  };
}
