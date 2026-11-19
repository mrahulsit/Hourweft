"use client";

import { Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProgressRingProps {
  value: number;
  target: number;
  label: string;
}

const R = 42;
const C = 2 * Math.PI * R;

export function ProgressRing({ value, target, label }: ProgressRingProps) {
  const safeTarget = Math.max(target, 1);
  const ratio = Math.min(1, value / safeTarget);
  const offset = C * (1 - ratio);
  const isOvertime = value > safeTarget;
  const pctText = `${Math.round((value / safeTarget) * 100)}%`;

  return (
    <div className="p-5">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-500/15">
          <Target className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-ink">{label}</h3>
          <p className="text-xs text-ink-muted">
            {value.toFixed(1)}h of {target}h target
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative h-32 w-32">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              strokeWidth="9"
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={offset}
              className={cn(
                "transition-[stroke-dashoffset] duration-700 ease-out",
                isOvertime ? "stroke-overtime" : "stroke-brand-600 dark:stroke-brand-500"
              )}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-xl font-bold tracking-tight text-ink">
              {value.toFixed(0)}h
            </span>
            <span
              className={cn(
                "text-[10px] font-semibold uppercase tracking-wide",
                isOvertime ? "text-overtime" : "text-brand-600 dark:text-brand-400"
              )}
            >
              {pctText}
            </span>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-ink-muted">
          {isOvertime
            ? `${(value - safeTarget).toFixed(1)}h overtime this month`
            : "Based on your standard working hours this month"}
        </p>
      </div>
    </div>
  );
}
