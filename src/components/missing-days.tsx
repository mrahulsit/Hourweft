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
      <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
        All weekdays in {monthName(month)} {year} have entries. Well done!
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-center gap-2">
        <CalendarX2 className="h-4 w-4 text-amber-600" />
        <h3 className="text-sm font-semibold text-amber-800">Missing Entries</h3>
      </div>
      <p className="mt-1 text-xs text-amber-700">
        Weekdays in {monthName(month)} {year} with no work entered:
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {missingWeekdays.map((date) => (
          <span
            key={date}
            className="rounded-md border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-700"
            title={weekdayName(date)}
          >
            {formatLongDate(date).split(",")[1]?.trim()}
          </span>
        ))}
      </div>
    </div>
  );
}
