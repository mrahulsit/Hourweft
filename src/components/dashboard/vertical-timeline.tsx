"use client";

import type { WorkEntry } from "@/lib/constants";
import { categoryStyle, formatDuration, formatTimeShort } from "@/lib/format";
import { cn } from "@/lib/utils";

function groupByHour(entries: WorkEntry[]) {
  const buckets = new Map<string, WorkEntry[]>();
  for (const e of entries) {
    const hour = e.startTime ? Number(e.startTime.split(":")[0]) : 0;
    const key = String(hour).padStart(2, "0");
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(e);
  }
  return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export function VerticalTimeline({ entries }: { entries: WorkEntry[] }) {
  if (entries.length === 0) return null;
  const groups = groupByHour(entries);

  return (
    <ol className="space-y-5">
      {groups.map(([hour, group]) => (
        <li key={hour} className="relative pl-5">
          <span className="text-tabular absolute left-0 top-0.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
            {hour}
          </span>
          <span className={cn(
            "absolute left-[38px] top-2 h-2 w-2 -translate-x-1/2 rounded-full ring-2 ring-white dark:ring-slate-900",
            group.length ? "bg-brand-500" : "bg-slate-300 dark:bg-slate-700"
          )} />
          <span className="absolute left-[38px] top-4 h-full w-px -translate-x-1/2 bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-2 pl-6">
            {group.map((entry) => {
              const style = categoryStyle(entry.category);
              const hasTime = !!entry.startTime && !!entry.endTime;
              return (
                <div key={entry.id} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={cn("h-2 w-2 shrink-0 rounded-full", style.dot)} />
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.project}
                      </span>
                    </div>
                    {hasTime && (
                      <span className="text-tabular shrink-0 text-xs text-slate-500 dark:text-slate-400">
                        {formatTimeShort(entry.startTime!)} – {formatTimeShort(entry.endTime!)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-slate-600 dark:text-slate-400">{entry.description}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">{entry.category}</span>
                    <span className="text-tabular text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {formatDuration(entry.hours)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </li>
      ))}
    </ol>
  );
}