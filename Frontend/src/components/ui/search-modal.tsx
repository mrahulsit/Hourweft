"use client";

import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Search Modal (Vengeance UI), trimmed to what Hourweft uses: a Ctrl+K command
 * palette with live-filtered result rows and quick actions.
 */

export interface SearchResult {
  /** Primary label (also matched against the query). */
  name: string;
  /** Secondary text (also matched). */
  meta?: string;
  /** Leading icon. */
  icon?: React.ReactNode;
}

export interface QuickAction {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder?: string;
  /** Heading above the result rows. */
  resultsLabel?: string;
  results?: SearchResult[];
  quickActions?: QuickAction[];
  onSelectResult?: (result: SearchResult) => void;
}

const ROW = "flex w-full items-center rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]";
const MUTED = "text-[13px] text-neutral-400 dark:text-neutral-500";

export function SearchModal({
  open,
  onOpenChange,
  placeholder = "Search",
  resultsLabel = "Results",
  results = [],
  quickActions = [],
  onSelectResult,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Ctrl/⌘+K toggles, Escape closes. Refs keep the one-time listener current.
  const openRef = useRef(open);
  const setOpenRef = useRef(onOpenChange);
  useEffect(() => {
    openRef.current = open;
    setOpenRef.current = onOpenChange;
  });
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpenRef.current(!openRef.current);
      } else if (e.key === "Escape" && openRef.current) {
        setOpenRef.current(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const q = query.trim().toLowerCase();
  const shownResults = useMemo(
    () => (q ? results.filter((r) => `${r.name} ${r.meta ?? ""}`.toLowerCase().includes(q)) : results),
    [q, results]
  );
  const shownActions = q ? quickActions.filter((a) => a.label.toLowerCase().includes(q)) : quickActions;

  return (
    <div
      onClick={() => onOpenChange(false)}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh] transition-opacity duration-200",
        open ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm dark:bg-black/60" />
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal
        aria-label="Search"
        className={cn(
          "relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-200 ease-out",
          "border-black/[0.07] bg-white/85 text-neutral-900 shadow-[0_10px_40px_-14px_rgba(0,0,0,0.22)]",
          "dark:border-white/[0.08] dark:bg-card/90 dark:text-white dark:shadow-[0_18px_50px_-16px_rgba(0,0,0,0.7)]",
          open ? "translate-y-0 scale-100 opacity-100" : "-translate-y-2 scale-[0.98] opacity-0"
        )}
      >
        <div className="flex items-center gap-1 border-b border-black/[0.06] px-4 py-3.5 dark:border-white/[0.06]">
          <Search className="h-[18px] w-[18px] text-neutral-400 dark:text-neutral-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label="Search"
            className="min-w-0 flex-1 bg-transparent px-3 text-sm text-current outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
          />
          <kbd className="rounded-md border border-black/[0.06] bg-black/[0.03] px-1.5 py-0.5 font-sans text-[11px] font-medium text-neutral-400 dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-neutral-500">
            Ctrl K
          </kbd>
        </div>

        {results.length > 0 && (
          <div className="border-b border-black/[0.06] dark:border-white/[0.06]">
            <p className={cn(MUTED, "px-4 pt-3.5 pb-2")}>
              {resultsLabel}&nbsp;&nbsp;<span className="text-neutral-600 dark:text-neutral-300">{shownResults.length}</span>
            </p>
            <ul className="max-h-72 overflow-y-auto px-1.5 pb-1.5">
              {shownResults.map((result, i) => (
                <li key={`${result.name}-${i}`}>
                  <button type="button" onClick={() => onSelectResult?.(result)} className={ROW}>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center text-neutral-400 dark:text-neutral-500">
                      {result.icon}
                    </span>
                    <span className="ml-2.5 truncate text-sm">
                      {result.name}
                      {result.meta && <span className="pl-1.5 text-neutral-400 dark:text-neutral-500">{result.meta}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {shownActions.length > 0 && (
          <div className="px-1.5 py-1.5">
            <p className={cn(MUTED, "px-2.5 pt-2 pb-1")}>Quick actions</p>
            {shownActions.map((action) => (
              <button key={action.label} type="button" onClick={action.onClick} className={ROW}>
                <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg bg-black/[0.04] text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-300">
                  {action.icon ?? <Plus className="h-[15px] w-[15px]" />}
                </span>
                <span className="pl-3 text-sm">{action.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
