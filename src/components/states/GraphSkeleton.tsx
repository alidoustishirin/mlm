import { Skeleton } from '@/components/ui/Skeleton';

export function GraphSkeleton() {
  return (
    <div className="flex h-[640px] w-full flex-col items-center justify-center gap-6 rounded-2xl border border-black/5 bg-surface-subtle p-8">
      <Skeleton className="h-20 w-56 rounded-2xl" />
      <div className="h-8 w-px bg-surface-muted" />
      <div className="flex gap-6">
        <Skeleton className="h-24 w-52 rounded-2xl" />
        <Skeleton className="h-24 w-52 rounded-2xl" />
        <Skeleton className="h-24 w-52 rounded-2xl" />
      </div>
    </div>
  );
}
