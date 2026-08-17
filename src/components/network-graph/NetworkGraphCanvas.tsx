'use client';

import { useEffect, useMemo, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  type Edge,
  type Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useNetworkGraph } from './useNetworkGraph';
import { NetworkNode, type NetworkNodeData } from './NetworkNode';
import { ParentPreviewNode, type ParentPreviewNodeData } from './ParentPreviewNode';
import { GraphToolbar } from './GraphToolbar';
import { GraphSearch } from './GraphSearch';
import { GraphLegend } from './GraphLegend';
import { GraphSkeleton } from '@/components/states/GraphSkeleton';
import { GraphErrorState } from '@/components/states/GraphErrorState';
import { NewSellerEmptyState } from '@/components/states/NewSellerEmptyState';
import { GRAPH } from '@/config/business';
import type { NodeSearchResult } from '@/services/network.mock';

const nodeTypes = { networkNode: NetworkNode, parentPreview: ParentPreviewNode };

function NetworkGraphInner({ rootId, onOpenNode }: { rootId: string; onOpenNode: (id: string) => void }) {
  const graph = useNetworkGraph(rootId);
  const [flash, setFlash] = useState<string | null>(null);

  const selfLaidOut = graph.laidOutNodes.find((n) => n.id === rootId) ?? null;

  const nodes: Node<NetworkNodeData | ParentPreviewNodeData>[] = useMemo(() => {
    const list: Node<NetworkNodeData | ParentPreviewNodeData>[] = graph.laidOutNodes.map((n) => ({
      id: n.id,
      type: 'networkNode',
      position: { x: n.x, y: n.y },
      data: {
        summary: n.summary,
        isSelf: n.id === rootId,
        isLoading: n.isLoading,
        hasError: n.hasError,
        isExpanded: n.isExpanded,
        isFocused: n.id === flash,
        onToggle: graph.toggleNode,
        onOpenDetail: onOpenNode,
      } satisfies NetworkNodeData,
      draggable: false,
    }));

    if (graph.parent && selfLaidOut) {
      list.push({
        id: graph.parent.id,
        type: 'parentPreview',
        position: { x: selfLaidOut.x, y: selfLaidOut.y - 150 },
        data: { parent: graph.parent } satisfies ParentPreviewNodeData,
        draggable: false,
        selectable: false,
      });
    }
    return list;
  }, [graph.laidOutNodes, graph.parent, selfLaidOut, rootId, graph.toggleNode, onOpenNode, flash]);

  const edges: Edge[] = useMemo(() => {
    const list: Edge[] = graph.visibleEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: 'smoothstep',
      style: e.dashed
        ? { strokeDasharray: '6 5', stroke: '#8b93a1' }
        : { stroke: '#c7ccd4' },
    }));
    if (graph.parent && selfLaidOut) {
      list.push({
        id: `${graph.parent.id}->${rootId}`,
        source: graph.parent.id,
        target: rootId,
        type: 'smoothstep',
        style: { strokeDasharray: '3 4', stroke: '#c7ccd4' },
      });
    }
    return list;
  }, [graph.visibleEdges, graph.parent, selfLaidOut, rootId]);

  useEffect(() => {
    if (flash) {
      const t = setTimeout(() => setFlash(null), 2000);
      return () => clearTimeout(t);
    }
  }, [flash]);

  const handleSearchSelect = async (result: NodeSearchResult) => {
    await graph.expandPathTo(result.ancestorIds);
    onOpenNode(result.node.id);
    setFlash(result.node.id);
  };

  if (graph.rootLoading) return <GraphSkeleton />;
  if (graph.rootError) return <GraphErrorState message={graph.rootError} onRetry={graph.reloadInitial} />;
  if (graph.selfSummary && !graph.selfSummary.hasChildren) {
    return <NewSellerEmptyState />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <GraphToolbar selfPosition={selfLaidOut} />
        <GraphSearch rootId={rootId} onSelect={handleSearchSelect} />
      </div>
      <GraphLegend />
      <div className="h-[640px] w-full overflow-hidden rounded-2xl border border-black/5 bg-surface-subtle">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onlyRenderVisibleElements={nodes.length > GRAPH.virtualizationNodeThreshold}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.2}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
          nodesConnectable={false}
        >
          <Background gap={24} color="#e5e8ec" />
          <Controls showInteractive={false} position="bottom-left" />
        </ReactFlow>
      </div>
      {graph.totalMaterializedCount > GRAPH.virtualizationNodeThreshold && (
        <p className="text-xs text-ink-faint">
          {graph.totalMaterializedCount.toLocaleString('fa-IR')} نُد بارگذاری‌شده — رندر خارج از دید محدود شده است.
        </p>
      )}
    </div>
  );
}

export function NetworkGraphCanvas({ rootId, onOpenNode }: { rootId: string; onOpenNode: (id: string) => void }) {
  return (
    <ReactFlowProvider>
      <NetworkGraphInner rootId={rootId} onOpenNode={onOpenNode} />
    </ReactFlowProvider>
  );
}
