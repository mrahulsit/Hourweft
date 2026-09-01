"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { formatDateToISO, parseISO } from "@/lib/constants";
import { cn } from "@/lib/utils";

const DATE_DISPLAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

interface DateFieldProps {
  id?: string;
  value?: string;
  onChange: (iso: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}

export function DateField({ id, value, onChange, disabled, invalid }: DateFieldProps) {
  const [open, setOpen] = React.useState(false);
  const date = value ? parseISO(value) : undefined;

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          className={cn(
            "flex h-10 w-full items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm shadow-sm transition-colors",
            "hover:border-slate-400 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:border-slate-600",
            invalid &&
              "border-red-400 focus-visible:border-red-400 focus-visible:ring-red-500/40 dark:border-red-500"
          )}
        >
          <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
          <span
            className={cn(
              "flex-1 truncate text-left",
              !value && "text-slate-400 dark:text-slate-500"
            )}
          >
            {value ? DATE_DISPLAY.format(parseISO(value)) : "Select a date"}
          </span>
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={8}
          className="z-50 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_10px_30px_-6px_rgb(0_0_0/0.15)] dark:border-slate-700 dark:bg-slate-900"
        >
          <Calendar
            selected={date}
            onSelect={(day) => {
              if (day) {
                onChange(formatDateToISO(day));
                setOpen(false);
              }
            }}
            autoFocus={false}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}