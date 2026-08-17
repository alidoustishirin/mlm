'use client';

import { useEffect, useState } from 'react';
import { KpiCardGroup } from '@/components/kpi/KpiCardGroup';
import { NetworkGraphCanvas } from '@/components/network-graph/NetworkGraphCanvas';
import { NodeDetailSheet } from '@/components/node-detail/NodeDetailSheet';
import { BlockedUserBanner } from '@/components/states/BlockedUserBanner';
import { getSelf } from '@/services/network.mock';

export function DashboardClient({ rootId }: { rootId: string }) {
  const [openNodeId, setOpenNodeId] = useState<string | null>(null);
  const [isSelfBlocked, setIsSelfBlocked] = useState(false);

  useEffect(() => {
    setIsSelfBlocked(false);
    getSelf(rootId).then((self) => setIsSelfBlocked(self.status === 'blocked'));
  }, [rootId]);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
      <header>
        <h1 className="text-xl font-bold text-ink">داشبورد شبکه فروش</h1>
        <p className="mt-1 text-sm text-ink-muted">مروری بر عملکرد شما و ساختار شبکه‌ی زیرمجموعه‌تان</p>
      </header>

      {isSelfBlocked && <BlockedUserBanner />}

      <KpiCardGroup userId={rootId} />

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">درخت شبکه</h2>
        <NetworkGraphCanvas rootId={rootId} onOpenNode={setOpenNodeId} />
      </section>

      <NodeDetailSheet nodeId={openNodeId} onClose={() => setOpenNodeId(null)} />
    </main>
  );
}
