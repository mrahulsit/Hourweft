"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Clock,
  CalendarRange,
  Briefcase,
  CalendarCheck2,
  Clock3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard, StatSkeleton } from "@/components/ui/stat-card";
import { EntryRow } from "@/components/entry-row";
import { EntryDrawer } from "@/components/entry-drawer";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { TodayTimeline } from "@/components/dashboard/today-timeline";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { EmptyState } from "@/components/ui/empty-state";
import { SAVED_EVENT } from "@/components/add-entry-provider";
import { useAuth } from "@/components/auth/auth-provider";
import { api } from "@/lib/api";
import {
  currentMonth,
  currentYear,
  formatLongDate,
  monthName,
  todayISO,
  parseISO,
  addDaysISO,
  weekdaysInMonth,
} from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import type { DashboardStats, UserSettings, WorkEntry } from "@/lib/constants";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [todayEntries, setTodayEntries] = useState<WorkEntry[]>([]);
  const [monthEntries, setMonthEntries] = useState<WorkEntry[]>([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<WorkEntry | null>(null);
  const [deleting, setDeleting] = useState<WorkEntry | null>(null);

  const load = useCallback(async () => {
    const [statsRes, todayRes, monthRes, settingsRes] = await Promise.all([
      api.dashboard.get(currentMonth(), currentYear()),
      api.entries.today(),
      api.entries.list(currentMonth(), currentYear()),
      api.settings.get(),
    ]);
    setStats(statsRes);
    setTodayEntries(todayRes.entries);
    setTodayTotal(todayRes.totalHours);
    setMonthEntries(monthRes.entries);
    setSettings(settingsRes.settings);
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

  const firstName = useMemo(
    () => user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "",
    [user]
  );

  const weekTotal = useMemo(() => {
    const monday = parseISO(addDaysISO(todayISO(), -(parseISO(todayISO()).getDay() || 7) + 1));
    let total = 0;
    for (const e of monthEntries) {
      const d = parseISO(e.workDate);
      if (d >= monday && d <= parseISO(todayISO())) total += e.hours;
    }
    return total;
  }, [monthEntries]);

  const workingDays = useMemo(() => new Set(monthEntries.map((e) => e.workDate)).size, [monthEntries]);

  const monthTotal = stats?.totalHours ?? 0;
  const totalWeekdays = stats ? weekdaysInMonth(stats.month, stats.year) : 0;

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
  const standardHours = settings?.standardHours || 8;

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-page-title text-slate-900 dark:text-slate-100">
            {firstName ? (
              <>
                {greeting()}, <span className="text-brand-600 dark:text-brand-400">{firstName}</span>
              </>
            ) : (
              "Overview"
            )}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {formatLongDate(today)}
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="shrink-0">
          <Clock3 className="h-4 w-4" />
          Log Work
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <StatSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Clock}
            label="Today"
            value={todayTotal}
            formatValue={(n) => formatDuration(n)}
            sub={formatLongDate(today)}
          />
          <StatCard
            icon={CalendarRange}
            label="This Week"
            value={weekTotal}
            formatValue={(n) => formatDuration(n)}
            sub={`Target ${formatDuration(standardHours * 5)}`}
          />
          <StatCard
            icon={Briefcase}
            label="This Month"
            value={monthTotal}
            formatValue={(n) => formatDuration(n)}
            sub={monthName(currentMonth())}
          />
          <StatCard
            icon={CalendarCheck2}
            label="Working Days"
            display={`${workingDays} / ${totalWeekdays}`}
            sub="weekdays logged"
          />
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_17rem]">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-section-heading text-slate-900 dark:text-slate-100">
              Today&apos;s Timeline
            </h2>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {formatDuration(todayTotal)}
            </span>
          </div>
          <p className="mb-3 text-xs text-ink-muted">09:00 — 18:00</p>
          {todayEntries.some((e) => e.startTime && e.endTime) ? (
            <TodayTimeline entries={todayEntries} />
          ) : (
            <p className="py-6 text-center text-sm text-ink-muted">
              Add start/end times to your entries to see them on a timeline.
            </p>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-ink-muted dark:border-slate-800 dark:text-slate-500">
            <span>09:00</span>
            <span>12:00</span>
            <span>15:00</span>
            <span>18:00</span>
          </div>
        </Card>

        <Card className="p-5">
          <WeeklyChart entries={monthEntries} dailyTarget={standardHours} />
        </Card>

        {stats && (
          <Card>
            <ProgressRing
              label="Monthly Target"
              value={monthTotal}
              target={standardHours * totalWeekdays}
            />
          </Card>
        )}
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-section-heading text-slate-900 dark:text-slate-100">
            Today&apos;s Work
          </h2>
          <Button variant="outline" size="sm" onClick={() => setAddOpen(true)}>
            Add Entry
          </Button>
        </div>

        {todayEntries.length === 0 ? (
          <EmptyState
            icon={Clock3}
            title="No work logged today"
            description="Add your first work entry to start today's log."
            actionLabel="Log Work"
            onAction={() => setAddOpen(true)}
          />
        ) : (
          <Card className="divide-y divide-slate-100 p-2 dark:divide-slate-800">
            {todayEntries.map((entry) => (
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
        defaultDate={today}
        onSaved={load}
      />

      {editing && !addOpen && (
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