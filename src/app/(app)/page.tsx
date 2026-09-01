"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Plus,
  Clock,
  CalendarDays,
  FileText,
  CalendarX2,
  ArrowRight,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { WorkEntryForm } from "@/components/work-entry-form";
import { WorkEntryCard } from "@/components/work-entry-card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { useCountUp } from "@/hooks/use-count-up";
import { SAVED_EVENT } from "@/components/add-entry-provider";
import { useAuth } from "@/components/auth/auth-provider";
import { api } from "@/lib/api";
import {
  currentMonth,
  currentYear,
  formatLongDate,
  monthName,
  todayISO,
  formatShortDate,
} from "@/lib/constants";
import type { DashboardStats, UserSettings, WorkEntry } from "@/lib/constants";

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tile,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  sub: string;
  tile: string;
}) {
  const animated = useCountUp(value);
  const rounded = value % 1 !== 0 ? animated.toFixed(1) : Math.round(animated).toFixed(0);
  return (
    <Card className="group hover:shadow-lifted transition-shadow">
      <CardContent className="flex items-start gap-4 p-5">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tile} shadow-sm transition-transform group-hover:scale-105`}
        >
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {rounded}
          </p>
          <p className="truncate text-xs text-slate-400 dark:text-slate-500">{sub}</p>
        </div>
      </CardContent>
    </Card>
  );
}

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

  const monthTarget = useMemo(
    () => (stats ? Number((stats.daysInMonth * 5 / 7).toFixed(0)) * (settings?.standardHours || 8) : 0),
    [stats, settings]
  );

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

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={
          firstName ? (
            <>
              {greeting()}, <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">{firstName}</span>
            </>
          ) : (
            "Dashboard"
          )
        }
        description={`Here's your work for ${monthName(currentMonth())} ${currentYear()}`}
        defaultDate={todayISO()}
        onSaved={load}
      />

      {loading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
          </div>
        </div>
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Clock}
              label="Total Hours"
              value={stats.totalHours}
              sub={`in ${monthName(stats.month)}`}
              tile="from-indigo-500 to-violet-600"
            />
            <StatCard
              icon={CalendarDays}
              label="Days Logged"
              value={stats.daysLogged}
              sub={`of ${stats.daysInMonth} days`}
              tile="from-emerald-500 to-teal-600"
            />
            <StatCard
              icon={FileText}
              label="Work Entries"
              value={stats.entryCount}
              sub="total entries"
              tile="from-amber-500 to-orange-600"
            />
            <StatCard
              icon={CalendarX2}
              label="Missing Weekdays"
              value={stats.missingWeekdays.length}
              sub={
                stats.missingWeekdays.length === 0 ? "month complete" : "weekdays to fill"
              }
              tile={
                stats.missingWeekdays.length > 0
                  ? "from-rose-500 to-pink-600"
                  : "from-emerald-500 to-teal-600"
              }
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <WeeklyChart entries={monthEntries} />
            </Card>
            <Card>
              <ProgressRing
                value={stats.totalHours}
                target={monthTarget || 1}
                label="Monthly goal"
              />
            </Card>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 dark:border-amber-500/30 dark:from-amber-500/10 dark:to-orange-500/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {stats.missingWeekdays.length === 0 ? (
                  <Trophy className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <CalendarX2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                )}
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {stats.missingWeekdays.length === 0 ? "Month Complete" : "Missing Entries"}
                </h3>
              </div>
              <Link
                href="/timesheet"
                className="inline-flex items-center gap-1 rounded-lg bg-white/70 px-2.5 py-1 text-xs font-medium text-amber-800 shadow-sm transition-colors hover:bg-white dark:bg-white/10 dark:text-amber-300 dark:hover:bg-white/20"
              >
                View timesheet <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {stats.missingWeekdays.length === 0 ? (
              <p className="mt-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                All weekdays in {monthName(stats.month)} {stats.year} have entries. Great job!
              </p>
            ) : (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {stats.missingWeekdays.map((date) => (
                  <span
                    key={date}
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-800 shadow-sm dark:border-amber-500/30 dark:bg-white/10 dark:text-amber-300"
                  >
                    {formatShortDate(date)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Today&apos;s Entries
          </h2>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            {todayTotal} hrs total
          </span>
        </div>

        {todayEntries.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
              <Clock className="h-7 w-7 text-slate-400 dark:text-slate-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No work logged for today ({formatLongDate(todayISO())})
              </p>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                Add your first entry for today.
              </p>
            </div>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Work Entry
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {todayEntries.map((entry) => (
              <WorkEntryCard
                key={entry.id}
                entry={entry}
                onEdit={(e) => setEditing(e)}
                onDelete={(e) => setDeleting(e)}
                onDuplicate={handleDuplicate}
              />
            ))}
          </div>
        )}
      </div>

      <WorkEntryForm
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultDate={todayISO()}
        onSaved={load}
      />

      {editing && !addOpen && (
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
