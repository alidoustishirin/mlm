'use client';

import { useEffect, useState } from 'react';
import { getNode } from '@/services/network.mock';
import { NodeDetailHeader } from './NodeDetailHeader';
import { NodePerformanceSection } from './NodePerformanceSection';
import { NodeRiskIndicator } from './NodeRiskIndicator';
import { NodeMoreDetailsTab } from './NodeMoreDetailsTab';
import { NodeDetailSkeleton } from '@/components/states/NodeDetailSkeleton';
import type { NodeDetail } from '@/types/network';

type Tab = 'overview' | 'more';

export function NodeDetailSheet({ nodeId, onClose }: { nodeId: string | null; onClose: () => void }) {
  const [node, setNode] = useState<NodeDetail | null>(null);
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    if (!nodeId) return;
    setNode(null);
    setTab('overview');
    let cancelled = false;
    getNode(nodeId).then((n) => {
      if (!cancelled) setNode(n);
    });
    return () => {
      cancelled = true;
    };
  }, [nodeId]);

  const isOpen = Boolean(nodeId);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/20 transition-opacity ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-sm transform bg-surface shadow-2xl transition-transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="flex items-center justify-between border-b border-black/5 px-5 py-3">
          <h3 className="text-sm font-semibold text-ink">جزئیات نُد</h3>
          <button type="button" onClick={onClose} className="text-ink-faint hover:text-ink" aria-label="بستن">
            ✕
          </button>
        </div>

        {!node && <NodeDetailSkeleton />}

        {node && (
          <div className="flex h-[calc(100%-49px)] flex-col">
            <div className="space-y-5 overflow-auto p-5">
              <NodeDetailHeader node={node} />
              <NodePerformanceSection node={node} />
              <NodeRiskIndicator nplRate={node.nplRate} riskLevel={node.riskLevel} />
            </div>

            <div className="border-t border-black/5">
              <div className="flex px-5 pt-3">
                <button
                  type="button"
                  onClick={() => setTab('overview')}
                  className={`border-b-2 px-3 pb-2 text-sm font-medium ${
                    tab === 'overview' ? 'border-brand-500 text-brand-600' : 'border-transparent text-ink-faint'
                  }`}
                >
                  خلاصه
                </button>
                <button
                  type="button"
                  onClick={() => setTab('more')}
                  className={`border-b-2 px-3 pb-2 text-sm font-medium ${
                    tab === 'more' ? 'border-brand-500 text-brand-600' : 'border-transparent text-ink-faint'
                  }`}
                >
                  جزئیات بیشتر
                </button>
              </div>
              {tab === 'more' && (
                <div className="max-h-64 overflow-auto px-5 py-3">
                  <NodeMoreDetailsTab node={node} />
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
