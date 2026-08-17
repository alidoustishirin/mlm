'use client';

import { useState, type ReactNode } from 'react';
import clsx from 'clsx';

export function Tooltip({ label, children, disabledReason }: { label: ReactNode; children: ReactNode; disabledReason?: string }) {
  const [open, setOpen] = useState(false);
  const content = disabledReason ?? label;

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className={clsx(
            'pointer-events-none absolute bottom-full right-1/2 z-20 mb-2 w-max max-w-xs translate-x-1/2 rounded-lg bg-ink px-3 py-1.5 text-xs text-white shadow-lg'
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
