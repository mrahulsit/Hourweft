"use client";

import { useMemo, useState } from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DateField } from "@/components/ui/date-field";
import { formatLongDate, todayISO } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type ExportRange =
  | { period: "week" | "month" }
  | { period: "custom"; startDate: string; endDate: string };

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: string;
  onExport: (type: "excel" | "pdf", range: ExportRange) => Promise<void>;
}

type Period = "week" | "month" | "custom";

export function ExportDialog({ open, onOpenChange, summary, onExport }: ExportDialogProps) {
  const [period, setPeriod] = useState<Period>("month");
  const [format, setFormat] = useState<"excel" | "pdf">("excel");
  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO());

  const rangeInvalid = period === "custom" && (!startDate || !endDate || startDate > endDate);

  const periodSummary = useMemo(() => {
    if (period === "custom") {
      if (!startDate || !endDate) return "Select a start and end date";
      if (startDate > endDate) return "Start date must be before end date";
      return `${formatLongDate(startDate)} – ${formatLongDate(endDate)}`;
    }
    return summary;
  }, [period, startDate, endDate, summary]);

  const run = async (type: "excel" | "pdf") => {
    if (rangeInvalid) return;
    const range: ExportRange =
      period === "custom" ? { period: "custom", startDate, endDate } : { period };
    setExporting(type);
    try {
      await onExport(type, range);
      onOpenChange(false);
    } finally {
      setExporting(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Timesheet</DialogTitle>
          <DialogDescription>Choose the period and format for your export.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Period</p>
            <div className="grid grid-cols-3 gap-2">
              {([
                { v: "week", label: "This Week" },
                { v: "month", label: "This Month" },
                { v: "custom", label: "Custom Range" },
              ] as { v: Period; label: string }[]).map((opt) => (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setPeriod(opt.v)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                    period === opt.v
                      ? "border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-500/15 dark:text-brand-300"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {period === "custom" && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="space-y-1.5">
                  <Label htmlFor="export-start-date">From</Label>
                  <DateField id="export-start-date" value={startDate} onChange={setStartDate} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="export-end-date">To</Label>
                  <DateField id="export-end-date" value={endDate} onChange={setEndDate} invalid={rangeInvalid} />
                </div>
              </div>
            )}

            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              Selected period: <span className="font-semibold text-slate-700 dark:text-slate-200">{periodSummary}</span>
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Format</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormat("excel")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  format === "excel"
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-500/15 dark:text-brand-300"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <FileSpreadsheet className="h-4 w-4" /> Excel
              </button>
              <button
                type="button"
                onClick={() => setFormat("pdf")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  format === "pdf"
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-500/15 dark:text-brand-300"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <FileText className="h-4 w-4" /> PDF
              </button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={!!exporting}>
            Cancel
          </Button>
          <Button onClick={() => run(format)} disabled={!!exporting || rangeInvalid}>
            {exporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Exporting…
              </>
            ) : (
              "Export"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}