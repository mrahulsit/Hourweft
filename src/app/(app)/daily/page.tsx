"use client";

import { useEffect, useState, useCallback } from "react";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { WorkEntryCard } from "@/components/work-entry-card";
import { WorkEntryForm } from "@/components/work-entry-form";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SAVED_EVENT } from "@/components/add-entry-provider";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import {
  formatLongDate,
  todayISO,
  weekdayName,
} from "@/lib/constants";
import type { WorkEntry } from "@/lib/constants";

interface GroupedDay {
  date: string;
  entries: WorkEntry[];
  totalHours: number;
}

function groupEntries(entries: WorkEntry[]): GroupedDay[] {
  const map = new Map<string, GroupedDay>();
  for (const e of entries) {
    if (!map.has(e.workDate)) {
      map.set(e.workDate, { date: e.workDate, entries: [], totalHours: 0 });
    }
    const group = map.get(e.workDate)!;
    group.entries.push(e);
    group.totalHours += e.hours;
  }
  return [...map.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export default function DailyLogPage() {
  const [days, setDays] = useState<GroupedDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<WorkEntry | null>(null);
  const [deleting, setDeleting] = useState<WorkEntry | null>(null);

  const load = useCallback(async () => {
    const now = new Date();
    const res = await api.entries.list(now.getMonth() + 1, now.getFullYear());
    setDays(groupEntries(res.entries));
  }, []);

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

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await api.entries.remove(deleting.id);
      setDeleting(null);
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuplicate = async (entry: WorkEntry) => {
    try {
      await api.entries.duplicate(entry.id);
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  const today = todayISO();

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Daily Log"
        description="All your work entries, grouped by day"
        defaultDate={today}
        onSaved={load}
      />

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-5 w-48 animate-pulse rounded bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ))}
        </div>
      ) : days.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
            <CalendarDays className="h-7 w-7 text-slate-400 dark:text-slate-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No entries for the current month
            </p>
            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
              Add your first work entry.
            </p>
          </div>
          <Button onClick={() => setAddOpen(true)}>Add Work Entry</Button>
        </div>
      ) : (
        <div className="space-y-8">
          {days.map((day) => (
            <section key={day.date}>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {formatLongDate(day.date)}
                    {day.date === today && (
                      <span className="ml-2 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                        Today
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{weekdayName(day.date)}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Daily Total: {day.totalHours.toFixed(2)} hrs
                </span>
              </div>
              <div className="space-y-2.5">
                {day.entries.map((entry) => (
                  <WorkEntryCard
                    key={entry.id}
                    entry={entry}
                    onEdit={(e) => setEditing(e)}
                    onDelete={(e) => setDeleting(e)}
                    onDuplicate={handleDuplicate}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <WorkEntryForm
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultDate={today}
        onSaved={load}
      />

      {editing && (
        <WorkEntryForm
          entry={editing}
          open={!!editing}
          onOpenChange={(open) => !open && setEditing(null)}
          onSaved={load}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete entry?"
        description={`Delete "${deleting?.project}" for ${deleting?.workDate}? This cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
