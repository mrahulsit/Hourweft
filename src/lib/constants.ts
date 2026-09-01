export const CATEGORIES = [
  "Development",
  "UI/UX",
  "Webflow",
  "Design",
  "Documentation",
  "Meeting",
  "Research",
  "Testing",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type ThemePreference = "light" | "dark" | "system";

export interface WorkEntry {
  id: string;
  workDate: string;
  project: string;
  category: string;
  description: string;
  hours: number;
  startTime: string | null;
  endTime: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MonthEntriesResponse {
  month: number;
  year: number;
  totalHours: number;
  entries: WorkEntry[];
}

export interface DashboardStats {
  month: number;
  year: number;
  daysInMonth: number;
  totalHours: number;
  daysLogged: number;
  entryCount: number;
  missingWeekdays: string[];
}

export interface UserSettings {
  employeeName: string;
  defaultProject: string;
  timezone: string;
  standardHours: number;
  theme: ThemePreference;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  securityQuestion?: string | null;
  createdAt?: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  image: string | null;
}

export const DEFAULT_TIMEZONE = "Asia/Kolkata";

export function formatDateToISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayISO(): string {
  return formatDateToISO(new Date());
}

export function parseISO(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function weekdayName(dateStr: string): string {
  return WEEKDAYS[parseISO(dateStr).getDay()];
}

export function formatLongDate(dateStr: string): string {
  const d = parseISO(dateStr);
  return `${WEEKDAYS[d.getDay()]}, ${MONTH_NAMES[d.getMonth()]} ${d.getDate()}`;
}

export function formatShortDate(dateStr: string): string {
  const d = parseISO(dateStr);
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
}

export function monthName(month: number): string {
  return MONTH_NAMES[month - 1];
}

export function currentMonth(): number {
  return new Date().getMonth() + 1;
}

export function currentYear(): number {
  return new Date().getFullYear();
}

export function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function addDaysISO(dateStr: string, days: number): string {
  const d = parseISO(dateStr);
  d.setDate(d.getDate() + days);
  return formatDateToISO(d);
}

export function startOfWeekISO(dateStr: string): string {
  const d = parseISO(dateStr);
  const day = d.getDay();
  const shift = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + shift);
  return formatDateToISO(d);
}

export function formatWeekRange(weekStart: string): string {
  const start = parseISO(weekStart);
  const end = parseISO(weekStart);
  end.setDate(end.getDate() + 6);
  const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function weekdaysInMonth(month: number, year: number): number {
  let count = 0;
  const total = daysInMonth(month, year);
  for (let d = 1; d <= total; d++) {
    const day = new Date(year, month - 1, d).getDay();
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}
