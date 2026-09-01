"use client";

import { useCallback, useRef, useState } from "react";
import { UploadCloud, FileSpreadsheet, FileText, X, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { api, type ImportParsedRow } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { formatLongDate } from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DraftRow extends ImportParsedRow {
  category: string;
  include: boolean;
}

export default function ImportPage() {
  const [project, setProject] = useState("");
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [result, setResult] = useState<{ created: number; skippedDuplicates: number; errors: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setParsing(true);
    setResult(null);
    try {
      const res = await api.import.parse(file);
      setFileName(file.name);
      setWarnings(res.warnings);
      setProject((prev) => prev || res.detectedProject || "");
      setRows(
        res.rows.map((r) => ({
          ...r,
          category: "Other",
          include: r.hours !== null && r.hours > 0 && !!r.description,
        }))
      );
      if (res.rows.length === 0) {
        toast.error("No rows could be parsed from this file");
      } else {
        toast.success(`Parsed ${res.rows.length} row${res.rows.length === 1 ? "" : "s"}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to parse file";
      toast.error(message);
    } finally {
      setParsing(false);
    }
  }, []);

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const updateRow = (index: number, patch: Partial<DraftRow>) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };

  const removeRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const reset = () => {
    setRows([]);
    setFileName(null);
    setWarnings([]);
    setResult(null);
  };

  const includedRows = rows.filter((r) => r.include);
  const totalHours = includedRows.reduce((s, r) => s + (r.hours ?? 0), 0);

  const canCommit =
    includedRows.length > 0 &&
    project.trim().length > 0 &&
    includedRows.every((r) => r.hours !== null && r.hours > 0 && r.description.trim().length > 0);

  const handleCommit = async () => {
    if (!canCommit) return;
    setCommitting(true);
    try {
      const res = await api.import.commit(
        includedRows.map((r) => ({
          workDate: r.workDate,
          project: project.trim(),
          category: r.category,
          description: r.description.trim(),
          hours: r.hours as number,
        }))
      );
      setResult({ created: res.created, skippedDuplicates: res.skippedDuplicates, errors: res.errors.length });
      if (res.created > 0) {
        toast.success(`Imported ${res.created} entr${res.created === 1 ? "y" : "ies"}`);
        setRows((prev) => prev.filter((r) => !r.include));
      }
      if (res.skippedDuplicates > 0) {
        toast.info(`Skipped ${res.skippedDuplicates} row${res.skippedDuplicates === 1 ? "" : "s"} already logged for that date`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to import entries";
      toast.error(message);
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-page-title text-slate-900 dark:text-slate-100">Import Timesheet</h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Dump historical timesheets (Excel or PDF) so they get stored as real entries you can export later.
        </p>
      </div>

      {rows.length === 0 ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={cn(
            "rounded-xl border-2 border-dashed p-12 text-center transition-colors",
            dragOver
              ? "border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10"
              : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
          )}
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15">
            <UploadCloud className="h-7 w-7 text-brand-600 dark:text-brand-400" />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {parsing ? "Parsing file…" : "Drop a timesheet file here, or browse"}
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Supports .xlsx and .pdf exported from this app or similar monthly timesheets
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={onFileInputChange}
          />
          <Button
            className="mt-5"
            onClick={() => fileInputRef.current?.click()}
            disabled={parsing}
          >
            {parsing ? "Parsing…" : "Choose File"}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {fileName?.toLowerCase().endsWith(".pdf") ? (
                  <FileText className="h-5 w-5 text-red-500" />
                ) : (
                  <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                )}
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{fileName}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={reset}>
                <X className="h-4 w-4" /> Start over
              </Button>
            </div>

            {warnings.length > 0 && (
              <div className="mt-3 space-y-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-500/30 dark:bg-amber-500/10">
                {warnings.map((w, i) => (
                  <p key={i} className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {w}
                  </p>
                ))}
              </div>
            )}

            <div className="mt-4 max-w-xs space-y-2">
              <Label htmlFor="import-project">Project</Label>
              <Input
                id="import-project"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                placeholder="e.g. PIE"
              />
              <p className="text-meta text-slate-400 dark:text-slate-500">
                Applied to every row in this import. You can re-categorize individual rows below.
              </p>
            </div>
          </Card>

          {result && (
            <Card className="p-4">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Imported {result.created} entr{result.created === 1 ? "y" : "ies"}
                {result.skippedDuplicates > 0 && `, skipped ${result.skippedDuplicates} duplicate${result.skippedDuplicates === 1 ? "" : "s"}`}
              </p>
            </Card>
          )}

          {rows.length === 0 ? (
            <EmptyState
              icon={UploadCloud}
              title="All rows processed"
              description="Upload another file to continue importing."
            />
          ) : (
            <>
              <Card className="overflow-hidden">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rows.map((row, index) => (
                    <div
                      key={`${row.workDate}-${index}`}
                      className={cn(
                        "flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-start",
                        !row.include && "opacity-50"
                      )}
                    >
                      <div className="flex items-center gap-3 sm:w-40 sm:shrink-0">
                        <input
                          type="checkbox"
                          checked={row.include}
                          onChange={(e) => updateRow(index, { include: e.target.checked })}
                          className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600"
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{row.workDate}</p>
                          <p className="text-meta text-slate-400 dark:text-slate-500">{formatLongDate(row.workDate)}</p>
                        </div>
                      </div>

                      <textarea
                        value={row.description}
                        onChange={(e) => updateRow(index, { description: e.target.value })}
                        rows={2}
                        className="min-w-0 flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
                      />

                      <div className="flex items-center gap-2 sm:w-64 sm:shrink-0">
                        <Select
                          value={row.category}
                          onChange={(e) => updateRow(index, { category: e.target.value })}
                          className="w-36"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </Select>
                        <Input
                          type="number"
                          step="any"
                          min="0.1"
                          max="24"
                          value={row.hours ?? ""}
                          onChange={(e) =>
                            updateRow(index, { hours: e.target.value ? Number(e.target.value) : null })
                          }
                          className="w-20"
                          placeholder="Hrs"
                        />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => removeRow(index)}
                          aria-label="Remove row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{includedRows.length}</span> row
                  {includedRows.length === 1 ? "" : "s"} selected · {formatDuration(totalHours)} total
                </p>
                <Button onClick={handleCommit} disabled={!canCommit || committing}>
                  {committing ? "Importing…" : `Import ${includedRows.length} ${includedRows.length === 1 ? "Entry" : "Entries"}`}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
