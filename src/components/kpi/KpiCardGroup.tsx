'use client';

import { useState } from 'react';
import { KpiCard } from './KpiCard';
import { PeriodFilter } from './PeriodFilter';
import { DataFreshnessBanner } from './DataFreshnessBanner';
import { KpiSkeleton } from '@/components/states/KpiSkeleton';
import { useKpis } from '@/hooks/useKpis';
import { getMonthlyPeriodLabel } from '@/lib/period';
import type { PeriodScope } from '@/types/network';

export function KpiCardGroup({ userId }: { userId: string }) {
  const [periodScope, setPeriodScope] = useState<PeriodScope>({ kind: 'all_time' });

  const totalPeriod = useKpis(userId, periodScope);
  const monthly = useKpis(userId, { kind: 'monthly_performance' });

  return (
    <section className="space-y-8">
      <DataFreshnessBanner asOfISO={totalPeriod.data?.asOfISO ?? monthly.data?.asOfISO ?? null} />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-ink">عملکرد کل دوره</h2>
          <PeriodFilter value={periodScope} onChange={setPeriodScope} />
        </div>
        {totalPeriod.isLoading && <KpiSkeleton />}
        {totalPeriod.error && <p className="text-sm text-status-blocked">{totalPeriod.error}</p>}
        {totalPeriod.data && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KpiCard title="مبلغ فروش (تومان)" breakdown={totalPeriod.data.salesAmount} />
            <KpiCard title="تعداد بیمه‌نامه صادرشده" breakdown={totalPeriod.data.policiesIssued} />
            <KpiCard title="کارمزد دریافتی" breakdown={totalPeriod.data.commissionReceived} />
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-semibold text-ink">
          عملکرد ماهانه <span className="font-normal text-ink-faint">({getMonthlyPeriodLabel()})</span>
        </h2>
        {monthly.isLoading && <KpiSkeleton />}
        {monthly.error && <p className="text-sm text-status-blocked">{monthly.error}</p>}
        {monthly.data && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KpiCard title="مبلغ فروش (تومان)" breakdown={monthly.data.salesAmount} />
            <KpiCard title="تعداد بیمه‌نامه صادرشده" breakdown={monthly.data.policiesIssued} />
            <KpiCard title="کارمزد دریافتی" breakdown={monthly.data.commissionReceived} />
          </div>
        )}
      </div>
    </section>
  );
}
