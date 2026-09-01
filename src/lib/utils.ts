export function parseMonth(month?: string, year?: string): { month: number; year: number } {
  const m = month ? parseInt(month, 10) : new Date().getMonth() + 1;
  const y = year ? parseInt(year, 10) : new Date().getFullYear();
  return {
    month: m >= 1 && m <= 12 ? m : new Date().getMonth() + 1,
    year: y >= 1900 && y <= 2100 ? y : new Date().getFullYear(),
  };
}

export function getDaysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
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
