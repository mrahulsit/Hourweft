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
    <div>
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
        <span className="ml-auto text-sm font-medium text-gray-600">
          Monthly Total: <span className="font-semibold">{totalHours.toFixed(2)} hrs</span>
        </span>
      </div>

      <div className="mb-6">
        <MissingDays missingWeekdays={missing} month={month} year={year} />
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <FileText className="h-8 w-8 text-gray-300" />
          <div>
            <p className="text-sm font-medium text-gray-600">
              No entries for {monthName(month)} {year}
            </p>
            <p className="text-xs text-gray-400">
              Go to the Dashboard or Daily Log to add entries.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 font-semibold text-gray-700">Date</th>
                <th className="px-4 py-3 font-semibold text-gray-700">Day</th>
                <th className="px-4 py-3 font-semibold text-gray-700">
                  Projects / Work Summary
                </th>
                <th className="px-4 py-3 text-right font-semibold text-gray-700">
                  Total Hours
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.date}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                >
                  <td className="px-4 py-3 whitespace-nowrap font-medium">
                    {formatShortDate(row.date)}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{row.day}</td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      {row.descriptions.map((d, i) => (
                        <p key={i} className="text-gray-700">
                          {d}
                        </p>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {row.totalHours.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-200 bg-gray-50">
                <td colSpan={3} className="px-4 py-3 font-semibold text-gray-700">
                  Total
                </td>
                <td className="px-4 py-3 text-right font-bold text-gray-900">
                  {totalHours.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {settings && (
        <p className="mt-4 text-xs text-gray-400">
          Exports use employee name: <span className="font-medium">{settings.employeeName || "Not set"}</span>
        </p>
      )}
    </div>
  );
}
