'use client';

import { useState } from 'react';
import { Tooltip } from '@/components/ui/Tooltip';
import { getNodeDetailRolePolicy } from './roleContent';
import { toPersianDigits } from '@/lib/formatNumber';
import type { NodeDetail } from '@/types/network';

function CopyableReferralLink({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const link = `https://plusbimeh.ir/r/${code}`;

  return (
    <div className="flex items-center gap-2">
      <input
        readOnly
        value={link}
        className="min-w-0 flex-1 rounded-lg border border-black/10 bg-surface px-2.5 py-1.5 text-xs text-ink-muted"
        dir="ltr"
      />
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(link);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="shrink-0 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
      >
        {copied ? 'کپی شد' : 'کپی'}
      </button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}

export function NodeMoreDetailsTab({ node }: { node: NodeDetail }) {
  const policy = getNodeDetailRolePolicy(node.role);

  return (
    <div className="space-y-1 divide-y divide-black/5">
      <div className="py-1.5">
        <p className="mb-1.5 text-sm text-ink-muted">لینک ریفرال</p>
        {policy.referralLink.enabled && node.referralCode ? (
          <CopyableReferralLink code={node.referralCode} />
        ) : (
          <Tooltip label={policy.referralLink.disabledReason ?? ''}>
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-lg border border-dashed border-black/10 px-2.5 py-1.5 text-right text-xs text-ink-faint"
            >
              غیرفعال — مخصوص نقش «مدیر فروش»
            </button>
          </Tooltip>
        )}
      </div>

      <Row label="استان / شهر" value={node.province && node.city ? `${node.province}، ${node.city}` : '—'} />
      <Row label="تعداد زیرمجموعه‌ها" value={toPersianDigits(node.subNetworkCount)} />
      <Row label="کارمزد ماه جاری" value={node.currentMonthCommission.displayLabel} />
      <Row label="کل کارمزد رسیده" value={node.totalCommissionReceived.displayLabel} />
    </div>
  );
}
