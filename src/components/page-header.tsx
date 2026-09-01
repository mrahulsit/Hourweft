"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WorkEntryForm } from "@/components/work-entry-form";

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
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
      {showAdd && (
        <>
          <Button onClick={() => setOpen(true)} className="shrink-0">
            <Plus className="h-4 w-4" />
            Add Work Entry
          </Button>
          <WorkEntryForm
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