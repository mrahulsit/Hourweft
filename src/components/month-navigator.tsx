"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { monthName, currentMonth, currentYear } from "@/lib/constants";

interface MonthNavigatorProps {
  month: number;
  year: number;
  onChange: (month: number, year: number) => void;
}

export function MonthNavigator({ month, year, onChange }: MonthNavigatorProps) {
  const goPrev = () => {
    if (month === 1) onChange(12, year - 1);
    else onChange(month - 1, year);
  };

  const goNext = () => {
    if (month === 12) onChange(1, year + 1);
    else onChange(month + 1, year);
  };

  const goToday = () => {
    onChange(currentMonth(), currentYear());
  };

  const isCurrent = month === currentMonth() && year === currentYear();

  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_1px_2px_0_rgb(0_0_0/0.03),0_1px_3px_0_rgb(0_0_0/0.06)] dark:border-slate-800 dark:bg-slate-900">
      <Button variant="ghost" size="icon" onClick={goPrev} aria-label="Previous month">
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <div className="flex items-center gap-3">
        <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {monthName(month)} {year}
        </span>
        {!isCurrent && (
          <Button variant="outline" size="sm" onClick={goToday}>
            Today
          </Button>
        )}
      </div>
      <Button variant="ghost" size="icon" onClick={goNext} aria-label="Next month">
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
