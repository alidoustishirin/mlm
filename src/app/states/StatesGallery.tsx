'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DemoBox } from '@/components/ui/DemoBox';
import { KpiSkeleton } from '@/components/states/KpiSkeleton';
import { GraphSkeleton } from '@/components/states/GraphSkeleton';
import { NodeDetailSkeleton } from '@/components/states/NodeDetailSkeleton';
import { BlockedUserBanner } from '@/components/states/BlockedUserBanner';
import { NetworkGraphCanvas } from '@/components/network-graph/NetworkGraphCanvas';
import { NodeDetailSheet } from '@/components/node-detail/NodeDetailSheet';
import {
  BLOCKED_DEMO_USER_ID,
  EMPTY_DEMO_USER_ID,
  ERROR_DEMO_PARENT_ID,
  LOAD_ERROR_ROOT_ID,
} from '@/services/network.mock';

export function StatesGallery() {
  const [openNodeId, setOpenNodeId] = useState<string | null>(null);

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-5 py-8">
      <header className="space-y-1">
        <Link href="/dashboard" className="text-sm text-brand-600 hover:underline">
          ← بازگشت به داشبورد
        </Link>
        <h1 className="text-xl font-bold text-ink">گالری استیت‌های الزامی</h1>
        <p className="text-sm text-ink-muted">
          مرور همه‌ی حالت‌های Loading / Empty / Error / Blocked برای هر بخش از داشبورد شبکه فروش، جهت بررسی UX.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-ink">۱. کارت‌های KPI</h2>
        <DemoBox title="Loading" description="اسکلتون به‌جای اسپینر تمام‌صفحه">
          <KpiSkeleton />
        </DemoBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-ink">۲. گراف درختی</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <DemoBox title="Loading" description="اسکلتون گراف حین واکشی اولیه">
            <GraphSkeleton />
          </DemoBox>
          <DemoBox title="Empty" description="فروشنده‌ی تازه‌وارد بدون هیچ زیرمجموعه‌ای (نمونه‌ی زنده)">
            <NetworkGraphCanvas rootId={EMPTY_DEMO_USER_ID} onOpenNode={setOpenNodeId} />
          </DemoBox>
        </div>
        <DemoBox
          title="Error در واکشی گراف + Retry"
          description="بار اول با خطا مواجه می‌شود؛ با کلیک روی «تلاش دوباره» بار دوم موفق می‌شود (نمونه‌ی زنده)."
        >
          <NetworkGraphCanvas rootId={LOAD_ERROR_ROOT_ID} onOpenNode={setOpenNodeId} />
        </DemoBox>
        <DemoBox
          title="خطا در بارگذاری یک زیرشاخه هنگام Expand"
          description="زیرمجموعه‌ی اول این نُد بار اول با خطا مواجه می‌شود؛ روی دکمه‌ی «تلاش دوباره» روی خودِ نُد کلیک کنید."
        >
          <NetworkGraphCanvas rootId={ERROR_DEMO_PARENT_ID} onOpenNode={setOpenNodeId} />
        </DemoBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-ink">۳. کارت جزئیات نُد</h2>
        <DemoBox title="Loading" description="اسکلتون پاپ‌آپ جزئیات حین واکشی">
          <div className="h-[420px] w-full max-w-sm overflow-hidden rounded-xl border border-black/5">
            <NodeDetailSkeleton />
          </div>
        </DemoBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-ink">۴. کاربر مسدود</h2>
        <DemoBox title="هشدار در داشبورد" description="کارمزد همچنان محاسبه می‌شود؛ فقط برداشت قفل است.">
          <BlockedUserBanner />
        </DemoBox>
        <DemoBox title="نمایش شبکه برای کاربر مسدود" description="نُدهای مسدود در شبکه هم به‌صورت بصری متمایز می‌شوند.">
          <NetworkGraphCanvas rootId={BLOCKED_DEMO_USER_ID} onOpenNode={setOpenNodeId} />
        </DemoBox>
      </section>

      <NodeDetailSheet nodeId={openNodeId} onClose={() => setOpenNodeId(null)} />
    </main>
  );
}
