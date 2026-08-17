import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        'rounded-xl2 border border-black/5 bg-surface p-5 shadow-sm',
        className
      )}
      {...props}
    />
  );
}
