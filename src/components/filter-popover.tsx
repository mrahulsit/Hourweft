"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CATEGORIES } from "@/lib/constants";

export interface TimesheetFilters {
  project: string;
  category: string;
}

const EMPTY: TimesheetFilters = { project: "", category: "" };

interface FilterPopoverProps {
  filters: TimesheetFilters;
  onApply: (f: TimesheetFilters) => void;
}

export function FilterPopover({ filters, onApply }: FilterPopoverProps) {
  const activeCount =
    (filters.project ? 1 : 0) + (filters.category ? 1 : 0);

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>
        <Button variant="outline" size="sm" className="relative">
          <Filter className="h-4 w-4" />
          Filter
          {activeCount > 0 && (
            <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={6}
          className="z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_10px_30px_-6px_rgb(0_0_0/0.15)] dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="filter-project">Project</Label>
              <Input
                id="filter-project"
                placeholder="Search project…"
                defaultValue={filters.project}
                onChange={(e) => onApply({ ...filters, project: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="filter-category">Category</Label>
              <Select
                id="filter-category"
                value={filters.category}
                onChange={(e) => onApply({ ...filters, category: e.target.value })}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onApply(EMPTY)}
                disabled={activeCount === 0}
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
              <PopoverPrimitive.Close asChild>
                <Button size="sm">Apply</Button>
              </PopoverPrimitive.Close>
            </div>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { EMPTY as EMPTY_FILTERS };