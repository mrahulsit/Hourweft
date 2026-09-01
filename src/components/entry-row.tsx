"use client";

import { MoreVertical, Pencil, Copy, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { type WorkEntry } from "@/lib/constants";
import { categoryStyle, formatDuration, formatTimeShort } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EntryRowProps {
  entry: WorkEntry;
  onEdit: (entry: WorkEntry) => void;
  onDelete: (entry: WorkEntry) => void;
  onDuplicate: (entry: WorkEntry) => void;
  showCategory?: boolean;
  className?: string;
}

export function EntryRow({ entry, onEdit, onDelete, onDuplicate, showCategory = true, className }: EntryRowProps) {
  const style = categoryStyle(entry.category);
  const hasTime = !!entry.startTime && !!entry.endTime;

  return (
    <div className={cn("group flex items-start gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50", className)}>
      <div className="relative hidden w-24 shrink-0 pt-0.5 text-right sm:block">
        {hasTime ? (
          <>
            <span className="text-tabular block text-sm font-medium text-slate-900 dark:text-slate-100">
              {formatTimeShort(entry.startTime!)}
            </span>
            <span className="text-tabular text-meta text-slate-400 dark:text-slate-500">
              {formatTimeShort(entry.endTime!)}
            </span>
          </>
        ) : (
          <span className="mt-1 block text-xs text-slate-400 dark:text-slate-500">No time</span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 shrink-0 rounded-full", style.dot)} />
          <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {entry.project}
          </span>
          {showCategory && (
            <span className="hidden shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400 sm:inline">
              {entry.category}
            </span>
          )}
          {hasTime && (
            <span className="text-tabular text-meta text-slate-400 dark:text-slate-500 sm:hidden">
              {formatTimeShort(entry.startTime!)} – {formatTimeShort(entry.endTime!)}
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-400">{entry.description}</p>
        {entry.remarks && (
          <p className="mt-1 truncate text-xs text-slate-400 dark:text-slate-500">{entry.remarks}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="text-tabular text-sm font-semibold text-slate-700 dark:text-slate-200">
          {formatDuration(entry.hours)}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-100 md:opacity-0 md:group-hover:opacity-100"
              aria-label={`Actions for ${entry.project}`}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(entry)}>
              <Pencil className="h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDuplicate(entry)}>
              <Copy className="h-4 w-4" /> Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600"
              onClick={() => onDelete(entry)}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}