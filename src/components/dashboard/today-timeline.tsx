"use client";

import { useMemo } from "react";
import type { WorkEntry } from "@/lib/constants";
import { categoryStyle, formatDuration, timeToMinutes } from "@/lib/format";
import { cn } from "@/lib/utils";

const START_MIN = 9 * 60;
const END_MIN = 18 * 60;
const RANGE = END_MIN - START_MIN;

interface TimelineEntry extends WorkEntry {
  _start: number;
  _end: number;
}

export function TodayTimeline({ entries }: { entries: WorkEntry[] }) {
  const items = useMemo<TimelineEntry[]>(() => {
    return entries
      .filter((e) => e.startTime && e.endTime)
      .map((e) => {
        const s = timeToMinutes(e.startTime)!;
        let end = timeToMinutes(e.endTime)!;
        if (end <= s) end += 24 * 60;
        return { ...e, _start: s, _end: end };
      })
      .sort((a, b) => a._start - b._start);
  }, [entries]);

  if (items.length === 0) return null;

  return (
    <div className="relative my-1 h-52">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="absolute inset-x-0 border-t border-dashed border-slate-200 dark:border-slate-800"
          style={{ top: `${(i / 4) * 100}%` }}
        />
      ))}
      {items.map((entry) => {
        const style = categoryStyle(entry.category);
        const top = Math.max(0, ((entry._start - START_MIN) / RANGE) * 100);
        const height = Math.min(100 - top, ((entry._end - entry._start) / RANGE) * 100);
        if (height <= 0) return null;
        return (
          <div
            key={entry.id}
            className={cn("group absolute rounded-md p-2 transition-colors", style.block)}
            style={{
              top: `${top}%`,
              height: `${height}%`,
            }}
            title={`${entry.project} · ${formatDuration(entry.hours)}`}
          >
            <div className={cn("absolute left-0 top-0 h-full w-1 rounded-l-md", style.dot)} />
            <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
              {entry.project}
            </p>
            <p className="text-tabular truncate text-[11px] text-slate-500 dark:text-slate-400">
              {entry.startTime!} – {entry.endTime!}
            </p>
          </div>
        );
      })}
    </div>
  );
}