'use client';

import { useEffect, useState } from 'react';
import { getKpis } from '@/services/network.mock';
import type { KpiPeriod } from '@/types/api';
import type { KpiSet } from '@/types/network';

interface UseKpisResult {
  data: KpiSet | null;
  isLoading: boolean;
  error: string | null;
}

export function useKpis(userId: string, period: KpiPeriod): UseKpisResult {
  const [data, setData] = useState<KpiSet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    getKpis({ userId }, period)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError('دریافت اطلاعات با خطا مواجه شد.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, JSON.stringify(period)]);

  return { data, isLoading, error };
}
