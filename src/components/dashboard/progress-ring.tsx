"use client";

import { Target } from "lucide-react";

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
  const pctText = `${Math.round(ratio * 100)}%`;

  return (
    <div className="p-5">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 shadow-sm">
          <Target className="h-4 w-4 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {label}
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">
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
              className="transition-[stroke-dashoffset] duration-700 ease-out"
              style={{ stroke: "url(#progress-gradient)" }}
            />
            <defs>
              <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {value.toFixed(0)}h
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              {pctText}
            </span>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
          Based on your standard working hours this month
        </p>
      </div>
    </div>
  );
}