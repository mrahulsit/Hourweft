const DEFAULT_TIMEZONE = 'Asia/Kolkata';

/** Calendar date (YYYY-MM-DD) as observed right now in the given IANA timezone. */
export function todayKeyInTimezone(timezone: string = DEFAULT_TIMEZONE): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')!.value;
    const m = parts.find((p) => p.type === 'month')!.value;
    const d = parts.find((p) => p.type === 'day')!.value;
    return `${y}-${m}-${d}`;
  } catch {
    return formatDateKey(new Date());
  }
}

/** {month, year} as observed right now in the given IANA timezone. */
export function todayMonthYearInTimezone(timezone: string = DEFAULT_TIMEZONE): { month: number; year: number } {
  const [y, m] = todayKeyInTimezone(timezone).split('-').map(Number);
  return { month: m, year: y };
}

export function parseMonth(month?: string, year?: string, timezone?: string): { month: number; year: number } {
  const fallback = todayMonthYearInTimezone(timezone);
  const m = month ? Number.parseInt(month, 10) : fallback.month;
  const y = year ? Number.parseInt(year, 10) : fallback.year;
  return {
    month: m >= 1 && m <= 12 ? m : fallback.month,
    year: y >= 1900 && y <= 2100 ? y : fallback.year,
  };
}

export function getDaysInMonth(month: number, year: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getMonthStart(month: number, year: number): Date {
  return new Date(Date.UTC(year, month - 1, 1));
}

export function getMonthEnd(month: number, year: number): Date {
  const days = getDaysInMonth(month, year);
  return new Date(Date.UTC(year, month - 1, days, 23, 59, 59, 999));
}

export function getWeekdaysInMonth(month: number, year: number): Date[] {
  const days = getDaysInMonth(month, year);
  const weekdays: Date[] = [];
  for (let day = 1; day <= days; day++) {
    const date = new Date(Date.UTC(year, month - 1, day));
    const dayOfWeek = date.getUTCDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      weekdays.push(date);
    }
  }
  return weekdays;
}

export function computeMissingWeekdays(
  month: number,
  year: number,
  loggedDates: Set<string>
): Date[] {
  const weekdays = getWeekdaysInMonth(month, year);
  return weekdays.filter((d) => {
    const key = formatDateKey(d);
    return !loggedDates.has(key);
  });
}

export function formatDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function timezoneList(): string[] {
  return [
    'Asia/Kolkata',
    'Asia/Dubai',
    'Asia/Singapore',
    'Europe/London',
    'Europe/Paris',
    'America/New_York',
    'America/Los_Angeles',
    'Australia/Sydney',
    'Pacific/Auckland',
  ];
}
