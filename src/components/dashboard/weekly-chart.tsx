"use client";

import { useMemo } from "react";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatDateToISO,
  formatLongDate,
  weekdayName,
  type WorkEntry,
} from "@/lib/constants";

interface DayBucket {
  date: string;
  label: string;
  full: string;
  hours: number;
  isToday: boolean;
}

export function WeeklyChart({ entries }: { entries: WorkEntry[] }) {
  const days = useMemo<DayBucket[]>(() => {
    const buckets: DayBucket[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = formatDateToISO(d);
      const hours = entries
        .filter((e) => e.workDate === iso)
        .reduce((sum, e) => sum + e.hours, 0);
      buckets.push({
        date: iso,
        label: weekdayName(iso).slice(0, 3),
        full: formatLongDate(iso),
        hours,
        isToday: i === 0,
      });
    }
    return buckets;
  }, [entries]);

  const max = Math.max(...days.map((d) => d.hours), 1);
  const total = days.reduce((sum, d) => sum + d.hours, 0);

  return (
    <div className="p-5">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 shadow-sm">
            <TrendingUp className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Last 7 days
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Hours logged per day
            </p>
          </div>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          {total.toFixed(1)}h total
        </span>
      </div>

      <div className="flex h-36 items-end gap-2 sm:gap-3">
        {days.map((day) => {
          const pct = Math.max(day.hours === 0 ? 0 : 8, (day.hours / max) * 100);
          return (
            <div
              key={day.date}
              className="group flex flex-1 flex-col items-center gap-2"
              title={`${day.full}: ${day.hours.toFixed(1)}h`}
            >
              <div className="flex w-full flex-1 items-end">
                <div
                  className={cn(
                    "w-full rounded-t-md transition-all duration-500",
                    day.isToday
                      ? "bg-gradient-to-t from-indigo-600 to-violet-500 shadow-[0_4px_12px_-4px_rgba(99,102,241,0.5)]"
                      : day.hours > 0
                        ? "bg-gradient-to-t from-indigo-400 to-violet-400 opacity-80 group-hover:opacity-100 dark:from-indigo-500 dark:to-violet-500"
                        : "bg-slate-200/60 dark:bg-slate-800"
                  )}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-wide",
                  day.isToday
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-slate-400 dark:text-slate-500"
                )}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}