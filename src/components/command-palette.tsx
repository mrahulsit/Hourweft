"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Clock3, FileText, LayoutDashboard, Plus, Settings, UploadCloud } from "lucide-react";
import { SearchModal, type QuickAction, type SearchResult } from "@/components/ui/search-modal";
import { EntryDrawer } from "@/components/entry-drawer";
import { notifySaved, useAddEntry } from "@/components/add-entry-provider";
import { api } from "@/lib/api";
import { currentMonth, currentYear, formatShortDate, type WorkEntry } from "@/lib/constants";
import { formatDuration } from "@/lib/format";

/** Dispatch this event to open the palette from a button. Ctrl+K also opens it. */
const OPEN_SEARCH_EVENT = "hourweft:open-search";

export function openSearch() {
  window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
}

export function CommandPalette() {
  const router = useRouter();
  const { openAdd } = useAddEntry();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [editing, setEditing] = useState<WorkEntry | null>(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_SEARCH_EVENT, handler);
    return () => window.removeEventListener(OPEN_SEARCH_EVENT, handler);
  }, []);

  // Load this month's entries each time the palette opens, so it reflects recent edits.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    api.entries
      .list(currentMonth(), currentYear())
      .then((res) => !cancelled && setEntries(res.entries))
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, [open]);

  const results = useMemo<SearchResult[]>(
    () =>
      entries.map((e) => ({
        name: `${e.project} · ${e.description}`,
        meta: `${formatShortDate(e.workDate)} · ${formatDuration(e.hours)} · ${e.category}`,
        icon: <FileText className="h-4 w-4" />,
      })),
    [entries]
  );

  const go = (href: string) => () => {
    setOpen(false);
    router.push(href);
  };

  const quickActions: QuickAction[] = [
    {
      label: "Log work",
      icon: <Plus className="h-[15px] w-[15px]" />,
      onClick: () => {
        setOpen(false);
        openAdd();
      },
    },
    { label: "Overview", icon: <LayoutDashboard className="h-[15px] w-[15px]" />, onClick: go("/") },
    { label: "Daily work", icon: <CalendarDays className="h-[15px] w-[15px]" />, onClick: go("/daily") },
    { label: "Timesheet", icon: <Clock3 className="h-[15px] w-[15px]" />, onClick: go("/timesheet") },
    { label: "Import", icon: <UploadCloud className="h-[15px] w-[15px]" />, onClick: go("/import") },
    { label: "Settings", icon: <Settings className="h-[15px] w-[15px]" />, onClick: go("/settings") },
  ];

  return (
    <>
      <SearchModal
        open={open}
        onOpenChange={setOpen}
        placeholder="Search this month's entries or jump to a page"
        resultsLabel="This month"
        results={results}
        quickActions={quickActions}
        onSelectResult={(result) => {
          setOpen(false);
          setEditing(entries[results.indexOf(result)] ?? null);
        }}
      />
      {editing && (
        <EntryDrawer
          entry={editing}
          open
          onOpenChange={(o) => !o && setEditing(null)}
          onSaved={() => {
            setEditing(null);
            notifySaved();
          }}
        />
      )}
    </>
  );
}
