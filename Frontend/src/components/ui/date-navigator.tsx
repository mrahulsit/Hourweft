"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DateNavigatorProps {
  label: React.ReactNode;
  onPrev: () => void;
  onNext: () => void;
  onToday?: () => void;
  /** Hides the Today button. */
  isToday?: boolean;
  disableNext?: boolean;
  ariaLabelPrev?: string;
  ariaLabelNext?: string;
  className?: string;
}

/** Prev / label / next / Today control shared by the Daily and Timesheet pages. */
export function DateNavigator({
  label,
  onPrev,
  onNext,
  onToday,
  isToday = false,
  disableNext = false,
  ariaLabelPrev = "Previous",
  ariaLabelNext = "Next",
  className,
}: DateNavigatorProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button variant="outline" size="icon-sm" onClick={onPrev} aria-label={ariaLabelPrev}>
        <ChevronLeft />
      </Button>
      <span className="min-w-[9rem] whitespace-nowrap text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>
      <Button variant="outline" size="icon-sm" onClick={onNext} aria-label={ariaLabelNext} disabled={disableNext}>
        <ChevronRight />
      </Button>
      {onToday && !isToday && (
        <Button variant="outline" size="sm" onClick={onToday}>
          Today
        </Button>
      )}
    </div>
  );
}
