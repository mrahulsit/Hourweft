"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { FileDown, Search } from "lucide-react";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { ExportDialog, type ExportRange } from "@/components/export-dialog";
import { FilterPopover, EMPTY_FILTERS, type TimesheetFilters } from "@/components/filter-popover";
import { SAVED_EVENT } from "@/components/add-entry-provider";
import { api, getToken } from "@/lib/api";
import {
  currentMonth,
  currentYear,
  monthName,
  todayISO,
  parseISO,
  addDaysISO,
  startOfWeekISO,
  weekdayName,
  formatWeekRange,
  formatLongDate,
  daysInMonth,
} from "@/lib/constants";
import { formatDuration, formatTimeShort } from "@/lib/format";
import { categoryStyle } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WorkEntry } from "@/lib/constants";

type View = "day" | "week" | "month";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function groupByDate(entries: WorkEntry[]): { date: string; entries: WorkEntry[]; total: number }[] {
  const map = new Map<string, WorkEntry[]>();
  for (const e of entries) {
    if (!map.has(e.workDate)) map.set(e.workDate, []);
    map.get(e.workDate)!.push(e);
  }
  return [...map.entries()]
    .map(([date, list]) => ({
      date,
      entries: list,
      total: list.reduce((s, e) => s + e.hours, 0),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

function groupWeeks(entries: WorkEntry[], month: number, year: number) {
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const start = startOfWeekISO(first);
  const totalDays = daysInMonth(month, year);
  const weeks: { start: string; entries: WorkEntry[] }[] = [];
  let cursor = start;
  while (cursor <= `${year}-${String(month).padStart(2, "0")}-${String(totalDays).padStart(2, "0")}`) {
    const weekEntries = entries.filter((e) => {
      const d = parseISO(e.workDate);
      const wEnd = parseISO(addDaysISO(cursor, 6));
      return d >= parseISO(cursor) && d <= wEnd;
    });
    if (weekEntries.length > 0) weeks.push({ start: cursor, entries: weekEntries });
    cursor = addDaysISO(cursor, 7);
  }
  return weeks;
}

export default function TimesheetPage() {
  const [view, setView] = useState<View>("day");
  const [focus, setFocus] = useState<string>(todayISO());
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<TimesheetFilters>(EMPTY_FILTERS);
  const [exportOpen, setExportOpen] = useState(false);

  const month = Number(focus.slice(5, 7));
  const year = Number(focus.slice(0, 4));

  const load = useCallback(async () => {
    const res = await api.entries.list(month, year);
    setEntries(res.entries);
  }, [month, year]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve()
      .then(load)
      .catch((err) => console.error(err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [load]);

  useEffect(() => {
    const handler = () => {
      load().catch((err) => console.error(err));
    };
    window.addEventListener(SAVED_EVENT, handler);
    return () => window.removeEventListener(SAVED_EVENT, handler);
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (view === "day" && e.workDate !== focus) return false;
      if (view === "week") {
        const start = startOfWeekISO(focus);
        const d = parseISO(e.workDate);
        if (!(d >= parseISO(start) && d <= parseISO(addDaysISO(start, 6)))) return false;
      }
      if (filters.project && !e.project.toLowerCase().includes(filters.project.toLowerCase())) return false;
      if (filters.category && e.category !== filters.category) return false;
      if (q && !(`${e.project} ${e.description} ${e.remarks ?? ""}`.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [entries, view, focus, filters, query]);

  const totalHours = filtered.reduce((s, e) => s + e.hours, 0);
  const dayGroups = useMemo(() => groupByDate(filtered), [filtered]);
  const weeks = useMemo(() => groupWeeks(filtered, month, year), [filtered, month, year]);

  const shift = useCallback((delta: number) => {
    setFocus((f) => {
      if (view === "day") return addDaysISO(f, delta);
      if (view === "week") return addDaysISO(f, delta * 7);
      const d = parseISO(f);
      const m = d.getMonth() + delta;
      const yy = d.getFullYear() + (m < 0 ? -1 : m > 11 ? 1 : 0);
      const mm = ((m % 12) + 12) % 12;
      return `${yy}-${String(mm + 1).padStart(2, "0")}-01`;
    });
  }, [view]);

  const periodLabel =
    view === "day"
      ? formatLongDate(focus)
      : view === "week"
        ? formatWeekRange(startOfWeekISO(focus))
        : `${monthName(month)} ${year}`;

  const isCurrent = view === "day" ? focus === todayISO() : view === "week" ? todayISO().slice(0, 7) === focus.slice(0, 7) : month === currentMonth() && year === currentYear();

  const exportSummary =
    view === "day" ? formatLongDate(focus) : view === "week" ? formatWeekRange(startOfWeekISO(focus)) : `${monthName(month)} ${year}`;

  const handleExport = async (type: "excel" | "pdf", range: ExportRange) => {
    const token = getToken();
    if (!token) return;

    const params = new URLSearchParams();
    let filenameSuffix: string;
    if (range.period === "custom") {
      params.set("startDate", range.startDate);
      params.set("endDate", range.endDate);
      filenameSuffix = `${range.startDate}_${range.endDate}`;
    } else if (range.period === "week") {
      const weekStart = startOfWeekISO(focus);
      const weekEnd = addDaysISO(weekStart, 6);
      params.set("startDate", weekStart);
      params.set("endDate", weekEnd);
      filenameSuffix = `${weekStart}_${weekEnd}`;
    } else {
      params.set("month", String(month));
      params.set("year", String(year));
      filenameSuffix = `${year}-${String(month).padStart(2, "0")}`;
    }

    const res = await fetch(`${API_BASE}/api/export/${type}?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      let msg = "Export failed";
      try {
        const data = await res.json();
        if (data?.error) msg = data.error;
      } catch {
        /* ignore */
      }
      throw new Error(msg);
    }
    const blob = await res.blob();
    const ext = type === "excel" ? "xlsx" : "pdf";
    const filename = `worklog-${filenameSuffix}.${ext}`;
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-page-title text-slate-900 dark:text-slate-100">
            Timesheet
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{periodLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setExportOpen(true)}>
            <FileDown className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl<View>
          options={[
            { label: "Day", value: "day" },
            { label: "Week", value: "week" },
            { label: "Month", value: "month" },
          ]}
          value={view}
          onChange={setView}
        />
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" size="icon-sm" onClick={() => shift(-1)} aria-label="Previous period">
            ‹
          </Button>
          <button onClick={() => setFocus(todayISO())} className="min-w-[9rem] text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
            {periodLabel}
          </button>
          <Button variant="ghost" size="icon-sm" onClick={() => shift(1)} aria-label="Next period" disabled={isCurrent}>
            ›
          </Button>
        </div>
        {!isCurrent && (
          <Button variant="outline" size="sm" onClick={() => setFocus(todayISO())}>
            Today
          </Button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <CompactMetric label="Total logged" value={formatDuration(totalHours)} />
        <CompactMetric label="Entries" value={String(filtered.length)} />
        <CompactMetric label="Working days" value={String(dayGroups.length)} />
        <CompactMetric label="Average / day" value={dayGroups.length ? formatDuration(totalHours / dayGroups.length) : "—"} />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, projects or notes…"
            className="pl-9"
            aria-label="Search entries"
          />
        </div>
        <FilterPopover filters={filters} onApply={setFilters} />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No entries found"
          description="Try adjusting your search or filters, or log some work."
        />
      ) : (
        <></>
      )}

      {!loading && filtered.length > 0 && view === "day" && (
        <DayGroups groups={dayGroups} />
      )}

      {!loading && filtered.length > 0 && view === "week" && (
        <WeeklySheet entries={filtered} focus={focus} />
      )}

      {!loading && filtered.length > 0 && view === "month" && (
        <div className="space-y-4">
          {weeks.map((week, i) => (
            <Card key={week.start} className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Week {i + 1}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {formatWeekRange(week.start)}
                </span>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {groupByDate(week.entries).map((g) => (
                  <div key={g.date} className="flex items-center justify-between px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-24 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {weekdayName(g.date).slice(0, 3)} {Number(g.date.slice(8, 10))}
                      </span>
                      <span className="hidden text-xs text-slate-400 sm:inline">
                        {g.entries.map((e) => e.project).join(", ")}
                      </span>
                    </div>
                    <span className="text-tabular text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {formatDuration(g.total)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between bg-slate-50/60 px-4 py-2 dark:bg-slate-800/40">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Week total</span>
                  <span className="text-tabular text-sm font-bold text-brand-600 dark:text-brand-400">
                    {formatDuration(week.entries.reduce((s, e) => s + e.hours, 0))}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        summary={exportSummary}
        onExport={handleExport}
      />
    </div>
  );
}

function CompactMetric({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-card-label text-slate-400 dark:text-slate-500">{label}</p>
      <p className="text-card-metric mt-1 text-slate-900 dark:text-slate-100">{value}</p>
    </Card>
  );
}

function DayGroups({ groups }: { groups: { date: string; entries: WorkEntry[]; total: number }[] }) {
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.date}>
          <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatLongDate(group.date)}
              </span>
              {group.date === todayISO() && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  Today
                </span>
              )}
            </div>
            <span className="text-tabular text-sm font-semibold text-slate-500 dark:text-slate-400">
              {formatDuration(group.total)}
            </span>
          </div>
          <Card className="divide-y divide-slate-100 p-2 dark:divide-slate-800">
            {group.entries.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <div className="hidden w-28 shrink-0 sm:block">
                  {entry.startTime && entry.endTime ? (
                    <>
                      <span className="text-tabular block text-sm font-medium text-slate-900 dark:text-slate-100">
                        {formatTimeShort(entry.startTime)}
                      </span>
                      <span className="text-tabular text-meta text-slate-400 dark:text-slate-500">
                        {formatTimeShort(entry.endTime)}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", categoryStyle(entry.category).dot)} />
                    <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{entry.project}</span>
                    <span className="truncate text-xs text-slate-400">{entry.category}</span>
                  </div>
                  <p className="truncate text-sm text-slate-600 dark:text-slate-400">{entry.description}</p>
                </div>
                <span className="text-tabular shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {formatDuration(entry.hours)}
                </span>
              </div>
            ))}
          </Card>
        </div>
      ))}
    </div>
  );
}

function WeeklySheet({ entries, focus }: { entries: WorkEntry[]; focus: string }) {
  const start = startOfWeekISO(focus);
  const days = Array.from({ length: 7 }, (_, i) => addDaysISO(start, i));
  const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
  const dayLabels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-[64px_repeat(7,1fr)] gap-1">
          <div />
          {days.map((d, i) => {
            const dayTotal = entries.filter((e) => e.workDate === d).reduce((s, e) => s + e.hours, 0);
            return (
              <div key={d} className="text-center">
                <p className="text-[10px] font-semibold uppercase text-slate-400">{dayLabels[i]}</p>
                <p className="text-tabular text-xs font-semibold text-slate-700 dark:text-slate-200">{Number(d.slice(8, 10))}</p>
                <p className="text-tabular text-[10px] font-medium text-slate-500">{formatDuration(dayTotal)}</p>
              </div>
            );
          })}

          {hours.map((h) => (
            <FragmentRow key={h} h={h} start={start} entries={entries} />
          ))}
        </div>
      </div>
    </div>
  );
}

function FragmentRow({ h, start, entries }: { h: number; start: string; entries: WorkEntry[] }) {
  const rowEntry = (day: string) =>
    entries.find((e) => {
      if (e.workDate !== day || !e.startTime || !e.endTime) return false;
      const s = Number(e.startTime.split(":")[0]);
      const en = Number(e.endTime.split(":")[0]);
      return h >= s && h < en;
    });

  return (
    <>
      <div className="flex items-start justify-end pr-2 text-[11px] text-slate-400">{String(h).padStart(2, "0")}</div>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const day = addDaysISO(start, i);
        const entry = rowEntry(day);
        return (
          <div key={i} className="h-12 rounded-md border border-slate-200 bg-slate-100/60 dark:border-slate-800 dark:bg-slate-900/40">
            {entry && (
              <div className="m-1 h-[calc(100%-8px)] rounded bg-brand-500/20 px-2 py-1">
                <p className="truncate text-[11px] font-semibold text-brand-700 dark:text-brand-300">{entry.project}</p>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}