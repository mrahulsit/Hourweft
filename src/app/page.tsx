"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Clock, CalendarDays, FileText, CalendarX2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { WorkEntryForm } from "@/components/work-entry-form";
import { WorkEntryCard } from "@/components/work-entry-card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SAVED_EVENT } from "@/components/add-entry-provider";
import { api } from "@/lib/api";
import {
  currentMonth,
  currentYear,
  formatLongDate,
  monthName,
  todayISO,
  formatShortDate,
} from "@/lib/constants";
import type { DashboardStats, WorkEntry } from "@/lib/constants";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [todayEntries, setTodayEntries] = useState<WorkEntry[]>([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<WorkEntry | null>(null);
  const [deleting, setDeleting] = useState<WorkEntry | null>(null);

  const load = useCallback(async () => {
    const [statsRes, todayRes] = await Promise.all([
      api.dashboard.get(currentMonth(), currentYear()),
      api.entries.today(),
    ]);
    setStats(statsRes);
    setTodayEntries(todayRes.entries);
    setTodayTotal(todayRes.totalHours);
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

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Track and review your work for ${monthName(currentMonth())} ${currentYear()}`}
        defaultDate={todayISO()}
        onSaved={load}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-gray-200" />
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Total Hours
                </CardTitle>
                <Clock className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalHours}</div>
                <p className="text-xs text-gray-500">in {monthName(stats.month)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Days Logged
                </CardTitle>
                <CalendarDays className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.daysLogged}
                  <span className="text-base font-normal text-gray-400">
                    {" "}
                    / {stats.daysInMonth}
                  </span>
                </div>
                <p className="text-xs text-gray-500">days with entries</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Work Entries
                </CardTitle>
                <FileText className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.entryCount}</div>
                <p className="text-xs text-gray-500">total entries</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Missing Weekdays
                </CardTitle>
                <CalendarX2 className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div
                  className={`text-2xl font-bold ${
                    stats.missingWeekdays.length > 0 ? "text-amber-600" : "text-green-600"
                  }`}
                >
                  {stats.missingWeekdays.length}
                </div>
                <p className="text-xs text-gray-500">
                  {stats.missingWeekdays.length === 0
                    ? "complete"
                    : "weekdays without entries"}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarX2 className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-semibold text-amber-800">Missing Entries</h3>
              </div>
              <Link
                href="/timesheet"
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
              >
                View timesheet <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {stats.missingWeekdays.length === 0 ? (
              <p className="mt-1 text-sm text-amber-700">
                All weekdays in {monthName(stats.month)} {stats.year} have entries.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {stats.missingWeekdays.map((date) => (
                  <span
                    key={date}
                    className="rounded-md border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-700"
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
          <h2 className="text-lg font-semibold text-gray-900">Today&apos;s Entries</h2>
          <span className="text-sm font-medium text-gray-600">
            {todayTotal} hrs total
          </span>
        </div>

        {todayEntries.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-300 bg-white py-12 text-center">
            <Clock className="h-8 w-8 text-gray-300" />
            <div>
              <p className="text-sm font-medium text-gray-600">
                No work logged for today ({formatLongDate(todayISO())})
              </p>
              <p className="text-xs text-gray-400">Add your first entry for today.</p>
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
