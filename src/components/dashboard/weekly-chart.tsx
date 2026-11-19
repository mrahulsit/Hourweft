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
import { formatDuration } from "@/lib/format";

interface DayBucket {
  date: string;
  label: string;
  full: string;
  hours: number;
  isToday: boolean;
}

export function WeeklyChart({
  entries,
  dailyTarget = 8,
}: {
  entries: WorkEntry[];
  dailyTarget?: number;
}) {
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
  const hasOvertime = days.some((d) => d.hours > dailyTarget);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
            <TrendingUp className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h3 className="text-section-heading text-ink">
              Weekly Activity
            </h3>
            <p className="text-tabular text-meta text-ink-muted">
              {formatDuration(total)} logged this week
            </p>
          </div>
        </div>
        <span className="text-sm font-semibold text-ink">
          Target {formatDuration(dailyTarget * 5)}
        </span>
      </div>

      <div className="flex h-36 items-end gap-2 sm:gap-3">
        {days.map((day) => {
          const pct = day.hours === 0 ? 0 : Math.max(10, (day.hours / max) * 100);
          const isOver = day.hours > dailyTarget;
          return (
            <div
              key={day.date}
              className="group flex flex-1 flex-col items-center gap-2"
              title={`${day.full}: ${formatDuration(day.hours)}${isOver ? " (overtime)" : ""}`}
            >
              <div className="flex w-full flex-1 items-end rounded-md bg-divider">
                <div
                  className={cn(
                    "w-full rounded-md transition-all duration-500",
                    isOver && "bg-overtime group-hover:brightness-110",
                    !isOver && day.isToday && "bg-brand-600 group-hover:brightness-110",
                    !isOver && !day.isToday && day.hours > 0 && "bg-brand-300 group-hover:bg-brand-400 dark:bg-brand-500/70"
                  )}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-wide",
                  day.isToday ? "text-brand-600 dark:text-brand-400" : "text-ink-muted"
                )}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>

      {hasOvertime && (
        <div className="mt-4 flex items-center gap-1.5 text-meta text-ink-muted">
          <span className="h-2 w-2 rounded-full bg-overtime" />
          Over {formatDuration(dailyTarget)} a day (overtime)
        </div>
      )}
    </div>
  );
}