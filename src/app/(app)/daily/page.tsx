"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { Clock3, ListChecks, Hourglass, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard, StatSkeleton } from "@/components/ui/stat-card";
import { EntryRow } from "@/components/entry-row";
import { EntryDrawer } from "@/components/entry-drawer";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { VerticalTimeline } from "@/components/dashboard/vertical-timeline";
import { EmptyState } from "@/components/ui/empty-state";
import { SAVED_EVENT } from "@/components/add-entry-provider";
import { api } from "@/lib/api";
import {
  formatLongDate,
  todayISO,
  addDaysISO,
  startOfWeekISO,
} from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import type { WorkEntry } from "@/lib/constants";

export default function DailyLogPage() {
  const [day, setDay] = useState<string>(todayISO());
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<WorkEntry | null>(null);
  const [deleting, setDeleting] = useState<WorkEntry | null>(null);

  const load = useCallback(async () => {
    const month = Number(day.slice(5, 7));
    const year = Number(day.slice(0, 4));
    const res = await api.entries.list(month, year);
    setEntries(res.entries.filter((e) => e.workDate === day));
  }, [day]);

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

  const totalHours = useMemo(() => entries.reduce((s, e) => s + e.hours, 0), [entries]);
  const standard = 8;
  const remaining = standard - totalHours;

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

  const isToday = day === todayISO();
  const isStartOfWeek = day === startOfWeekISO(day);

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-page-title text-slate-900 dark:text-slate-100">
            Daily Log
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {formatLongDate(day)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setDay((d) => addDaysISO(d, -1))}
            aria-label="Previous day"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[7.5rem] text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
            {formatLongDate(day)}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setDay((d) => addDaysISO(d, 1))}
            aria-label="Next day"
            disabled={isToday}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          {!isToday && (
            <Button variant="outline" size="sm" onClick={() => setDay(todayISO())}>
              Today
            </Button>
          )}
        </div>
        <Button onClick={() => setAddOpen(true)} className="shrink-0">
          <Clock3 className="h-4 w-4" />
          Add Entry
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <StatSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={Clock3} label="Logged" value={totalHours} formatValue={(n) => formatDuration(n)} sub="total time" />
          <StatCard icon={ListChecks} label="Entries" value={entries.length} display={String(entries.length)} sub="work entries" />
          <StatCard
            icon={Hourglass}
            label="Remaining"
            value={Math.max(0, remaining)}
            formatValue={(n) => formatDuration(n)}
            sub={`target ${formatDuration(standard)}`}
          />
        </div>
      )}

      <Card className="mt-6 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-section-heading text-slate-900 dark:text-slate-100">
            Daily Timeline
          </h2>
          {isStartOfWeek && <span className="text-xs text-slate-400">Start of week</span>}
        </div>
        {entries.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400 dark:text-slate-500">
            No entries for this day.
          </p>
        ) : (
          <VerticalTimeline entries={entries} />
        )}
      </Card>

      <div className="mt-6">
        <h2 className="mb-2 text-section-heading text-slate-900 dark:text-slate-100">
          Detailed Log
        </h2>
        {entries.length === 0 ? (
          <EmptyState
            icon={Clock3}
            title="No work logged on this day"
            description="Add your first entry to start the log."
            actionLabel="Add Entry"
            onAction={() => setAddOpen(true)}
          />
        ) : (
          <Card className="divide-y divide-slate-100 p-2 dark:divide-slate-800">
            {entries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                onEdit={(e) => setEditing(e)}
                onDelete={(e) => setDeleting(e)}
                onDuplicate={handleDuplicate}
              />
            ))}
          </Card>
        )}
      </div>

      <EntryDrawer
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultDate={day}
        onSaved={load}
      />

      {editing && (
        <EntryDrawer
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