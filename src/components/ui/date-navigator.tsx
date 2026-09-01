"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DateNavigatorProps {
  label: React.ReactNode;
  onPrev: () => void;
  onNext: () => void;
  onToday?: () => void;
  isToday?: boolean;
  ariaLabelPrev?: string;
  ariaLabelNext?: string;
  className?: string;
}

export function DateNavigator({
  label,
  onPrev,
  onNext,
  onToday,
  isToday = false,
  ariaLabelPrev = "Previous",
  ariaLabelNext = "Next",
  className,
}: DateNavigatorProps) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <Button variant="ghost" size="icon-sm" onClick={onPrev} aria-label={ariaLabelPrev}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {label}
        </span>
        {onToday && !isToday && (
          <Button variant="outline" size="sm" onClick={onToday}>
            Today
          </Button>
        )}
      </div>
      <Button variant="ghost" size="icon-sm" onClick={onNext} aria-label={ariaLabelNext}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}