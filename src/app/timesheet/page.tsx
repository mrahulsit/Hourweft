"use client";

import { useEffect, useState, useCallback } from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { MonthNavigator } from "@/components/month-navigator";
import { MissingDays } from "@/components/missing-days";
import { Button } from "@/components/ui/button";
import { SAVED_EVENT } from "@/components/add-entry-provider";
import { api, getToken } from "@/lib/api";
import {
  currentMonth,
  currentYear,
  formatShortDate,
  monthName,
  weekdayName,
  todayISO,
} from "@/lib/constants";
import type { WorkEntry, UserSettings } from "@/lib/constants";

interface GroupedRow {
  date: string;
  day: string;
  projectSummary: string;
  descriptions: string[];
  remarks: string[];
  totalHours: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function groupRows(entries: WorkEntry[]): GroupedRow[] {
  const map = new Map<string, GroupedRow>();
  for (const e of entries) {
    if (!map.has(e.workDate)) {
      map.set(e.workDate, {
        date: e.workDate,
        day: weekdayName(e.workDate),
        projectSummary: e.project,
        descriptions: [],
        remarks: [],
        totalHours: 0,
      });
    }
    const row = map.get(e.workDate)!;
    row.descriptions.push(e.description);
    if (e.remarks) row.remarks.push(e.remarks);
    row.totalHours += e.hours;
    const projects = new Set(row.projectSummary.split(", "));
    projects.add(e.project);
    row.projectSummary = [...projects].join(", ");
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export default function TimesheetPage() {
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [rows, setRows] = useState<GroupedRow[]>([]);
  const [totalHours, setTotalHours] = useState(0);
  const [missing, setMissing] = useState<string[]>([]);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);

  const load = useCallback(async () => {
    const [entriesRes, dashRes, settingsRes] = await Promise.all([
      api.entries.list(month, year),
      api.dashboard.get(month, year),
      api.settings.get(),
    ]);
    setRows(groupRows(entriesRes.entries));
    setTotalHours(entriesRes.totalHours);
    setMissing(dashRes.missingWeekdays);
    setSettings(settingsRes.settings);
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

  const handleMonthChange = (m: number, y: number) => {
    setMonth(m);
    setYear(y);
  };

  const handleExport = async (type: "excel" | "pdf") => {
    setExporting(type);
    try {
      const token = getToken();
      if (!token) return;
      const res = await fetch(`${API_BASE}/api/export/${type}?month=${month}&year=${year}`, {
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
        alert(msg);
        return;
      }
      const blob = await res.blob();
      const ext = type === "excel" ? "xlsx" : "pdf";
      const filename = `worklog-${year}-${String(month).padStart(2, "0")}.${ext}`;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Export failed");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Timesheet"
        description="Monthly view with export options"
        defaultDate={todayISO()}
        onSaved={load}
        showAdd={false}
      />

      <div className="mb-4">
        <MonthNavigator month={month} year={year} onChange={handleMonthChange} />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          onClick={() => handleExport("excel")}
          disabled={exporting !== null}
        >
          {exporting === "excel" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-4 w-4" />
          )}
          Export Excel
        </Button>
        <Button
          variant="outline"
          onClick={() => handleExport("pdf")}
          disabled={exporting !== null}
        >
          {exporting === "pdf" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileText className="h-4 w-4" />
          )}
          Export PDF
        </Button>
        <span className="ml-auto rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          Monthly Total: {totalHours.toFixed(2)} hrs
        </span>
      </div>

      <div className="mb-6">
        <MissingDays missingWeekdays={missing} month={month} year={year} />
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
            <FileText className="h-7 w-7 text-slate-400 dark:text-slate-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No entries for {monthName(month)} {year}
            </p>
            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
              Go to the Dashboard or Daily Log to add entries.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_0_rgb(0_0_0/0.03),0_1px_3px_0_rgb(0_0_0/0.06)] dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                  <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">Date</th>
                  <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">Day</th>
                  <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                    Projects / Work Summary
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">
                    Total Hours
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr
                    key={row.date}
                    className={`border-b border-slate-100 last:border-0 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:bg-indigo-500/5 ${
                      idx % 2 === 1 ? "bg-slate-50/50 dark:bg-slate-800/30" : "bg-white dark:bg-transparent"
                    }`}
                  >
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-900 dark:text-slate-100">
                      {formatShortDate(row.date)}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.day}</td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        {row.descriptions.map((d, i) => (
                          <p key={i} className="text-slate-700 dark:text-slate-300">
                            {d}
                          </p>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {row.totalHours.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-indigo-50/60 dark:border-slate-700 dark:bg-indigo-500/10">
                  <td colSpan={3} className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                    Total
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold text-indigo-700 dark:text-indigo-300">
                    {totalHours.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {settings && (
        <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          Exports use employee name:{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-200">{settings.employeeName || "Not set"}</span>
        </p>
      )}
    </div>
  );
}
