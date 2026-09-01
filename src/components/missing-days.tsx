"use client";

import { CalendarX2 } from "lucide-react";
import {
  formatLongDate,
  weekdayName,
  monthName,
} from "@/lib/constants";

interface MissingDaysProps {
  missingWeekdays: string[];
  month: number;
  year: number;
}

export function MissingDays({ missingWeekdays, month, year }: MissingDaysProps) {
  if (missingWeekdays.length === 0) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
        All weekdays in {monthName(month)} {year} have entries. Well done!
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 dark:border-amber-500/30 dark:from-amber-500/10 dark:to-orange-500/10">
      <div className="flex items-center gap-2">
        <CalendarX2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">Missing Entries</h3>
      </div>
      <p className="mt-1 text-xs text-amber-700 dark:text-amber-400/80">
        Weekdays in {monthName(month)} {year} with no work entered:
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {missingWeekdays.map((date) => (
          <span
            key={date}
            className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-800 shadow-sm dark:border-amber-500/30 dark:bg-white/10 dark:text-amber-300"
            title={weekdayName(date)}
          >
            {formatLongDate(date).split(",")[1]?.trim()}
          </span>
        ))}
      </div>
    </div>
  );
}
