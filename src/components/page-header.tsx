"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EntryDrawer } from "@/components/entry-drawer";

interface PageHeaderProps {
  title: React.ReactNode;
  description?: string;
  defaultDate?: string;
  onSaved?: () => void;
  showAdd?: boolean;
}

export function PageHeader({ title, description, defaultDate, onSaved, showAdd = true }: PageHeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-page-title text-slate-900 dark:text-slate-100">{title}</h1>
        {description && (
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
      {showAdd && (
        <>
          <Button onClick={() => setOpen(true)} className="shrink-0">
            <Plus className="h-4 w-4" />
            Log Work
          </Button>
          <EntryDrawer
            open={open}
            onOpenChange={setOpen}
            defaultDate={defaultDate}
            onSaved={() => onSaved?.()}
          />
        </>
      )}
    </div>
  );
}