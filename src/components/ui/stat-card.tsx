"use client";

import { cn } from "@/lib/utils";
import { useCountUp } from "@/hooks/use-count-up";

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: number;
  display?: string;
  formatValue?: (n: number) => string;
  sub?: string;
  className?: string;
}

export function StatCard({ icon: Icon, label, value, display: precomputed, formatValue, sub, className }: StatCardProps) {
  const animated = useCountUp(value ?? 0);
  const display = precomputed
    ? precomputed
    : formatValue
      ? formatValue(animated)
      : String(Math.round(animated));

  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors dark:border-slate-800 dark:bg-slate-900", className)}>
      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
          <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
        </div>
        <span className="text-card-label text-slate-400 dark:text-slate-500">
          {label}
        </span>
      </div>
      <p className="text-card-metric text-slate-900 dark:text-slate-100">
        {display}
      </p>
      {sub && (
        <p className="text-meta mt-1 text-slate-500 dark:text-slate-400">{sub}</p>
      )}
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2.5">
        <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-8 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-3 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}