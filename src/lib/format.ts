export function formatDuration(hours: number): string {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function timeToMinutes(t: string | null | undefined): number | null {
  if (!t) return null;
  const match = /^(\d{2}):(\d{2})$/.exec(t);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function minutesToTime(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function durationFromTimes(start?: string | null, end?: string | null): string | null {
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  if (s === null || e === null) return null;
  let diff = e - s;
  if (diff <= 0) diff += 24 * 60;
  return formatDuration(diff / 60);
}

export function formatTimeShort(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour} ${period}` : `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

export interface CategoryStyle {
  chip: string;
  dot: string;
  block: string;
}

const BASE: Record<string, CategoryStyle> = {
  Development: {
    chip: "bg-blue-50 text-blue-700 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30",
    dot: "bg-blue-500",
    block: "bg-blue-500/15",
  },
  "UI/UX": {
    chip: "bg-cyan-50 text-cyan-700 ring-cyan-100 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/30",
    dot: "bg-cyan-500",
    block: "bg-cyan-500/15",
  },
  Webflow: {
    chip: "bg-sky-50 text-sky-700 ring-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
    dot: "bg-sky-500",
    block: "bg-sky-500/15",
  },
  Design: {
    chip: "bg-rose-50 text-rose-700 ring-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
    dot: "bg-rose-500",
    block: "bg-rose-500/15",
  },
  Documentation: {
    chip: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600",
    dot: "bg-slate-500",
    block: "bg-slate-400/20",
  },
  Meeting: {
    chip: "bg-violet-50 text-violet-700 ring-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30",
    dot: "bg-violet-500",
    block: "bg-violet-500/15",
  },
  Research: {
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
    dot: "bg-emerald-500",
    block: "bg-emerald-500/15",
  },
  Testing: {
    chip: "bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
    dot: "bg-amber-500",
    block: "bg-amber-500/15",
  },
  Other: {
    chip: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600",
    dot: "bg-slate-500",
    block: "bg-slate-400/20",
  },
};

export function categoryStyle(category: string): CategoryStyle {
  return BASE[category] ?? BASE.Other;
}