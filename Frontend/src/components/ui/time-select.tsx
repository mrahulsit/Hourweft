"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

function generateTimes(step = 15): { value: string; label: string }[] {
  const times: { value: string; label: string }[] = [];
  for (let m = 0; m < 24 * 60; m += step) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    const value = `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    let period = "AM";
    let hour = h;
    if (h >= 12) period = "PM";
    if (hour === 0) hour = 12;
    if (hour > 12) hour -= 12;
    const label = mm === 0 ? `${hour} ${period}` : `${hour}:${String(mm).padStart(2, "0")} ${period}`;
    times.push({ value, label });
  }
  return times;
}

const TIMES = generateTimes();

interface TimeSelectProps {
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
}

export function TimeSelect({ id, value, onChange, placeholder = "Select time", invalid, disabled }: TimeSelectProps) {
  return (
    <SelectPrimitive.Root value={value || undefined} onValueChange={onChange} disabled={disabled}>
      <SelectPrimitive.Trigger
        id={id}
        className={cn(
          "flex h-10 w-full items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm shadow-sm transition-colors",
          "hover:border-slate-400 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "dark:bg-raised dark:hover:border-slate-600",
          invalid && "border-red-400",
          !value && "text-slate-400 dark:text-slate-500"
        )}
      >
        <Clock3 className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon className="ml-auto">
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-72 overflow-hidden rounded-xl border border-border bg-card shadow-soft"
        >
          <SelectPrimitive.Viewport className="p-1">
            {TIMES.map((t) => (
              <SelectPrimitive.Item
                key={t.value}
                value={t.value}
                className="flex cursor-pointer select-none items-center rounded-lg px-3 py-2 text-sm text-slate-700 outline-none data-[highlighted]:bg-slate-100 data-[state=checked]:font-semibold dark:text-slate-200 dark:data-[highlighted]:bg-slate-800"
              >
                <SelectPrimitive.ItemText>{t.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="ml-auto pl-3">
                  <Check className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}