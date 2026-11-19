"use client";

import { cn } from "@/lib/utils";
import StatsCounter from "@/components/ui/stats-counter";
import { GlowBorderCard } from "@/components/ui/glow-border-card";

// Brand blues for the hover glow (brand-300 → brand-700 and back).
const GLOW_COLORS = ["#93c5fd", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8", "#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe"];

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: number;
  display?: string;
  formatValue?: (n: number) => string;
  sub?: string;
  className?: string;
}

export function StatCard({ icon: Icon, label, value, display, formatValue, sub, className }: StatCardProps) {
  return (
    <GlowBorderCard
      width="100%"
      aspectRatio="auto"
      borderRadius="1rem"
      gradientColors={GLOW_COLORS}
      borderWidth="0.5em"
      blurAmount="0.6em"
      inset="-0.5em"
      animationDuration={6}
      className={cn(
        "group block border border-border bg-card shadow-soft transition-shadow hover:shadow-soft-lg dark:bg-card",
        className
      )}
      glowClassName="opacity-0 transition-opacity duration-300 group-hover:opacity-60"
      contentClassName="p-5"
    >
      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
          <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
        </div>
        <span className="text-card-label text-ink-muted">{label}</span>
      </div>
      <p className="text-card-metric text-slate-900 dark:text-slate-100">
        {display ?? (
          <StatsCounter
            value={value ?? 0}
            duration={0.8}
            format={formatValue ?? ((n) => String(Math.round(n)))}
          />
        )}
      </p>
      {sub && <p className="text-meta mt-1 text-slate-500 dark:text-slate-400">{sub}</p>}
    </GlowBorderCard>
  );
}

export function StatSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-2.5">
        <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-8 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-3 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
