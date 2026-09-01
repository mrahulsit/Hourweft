"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DateField } from "@/components/ui/date-field";
import { TimeSelect } from "@/components/ui/time-select";
import { api } from "@/lib/api";
import { CATEGORIES, todayISO } from "@/lib/constants";
import { timeToMinutes } from "@/lib/format";
import type { WorkEntry } from "@/lib/constants";

const formSchema = z.object({
  workDate: z.string().min(1, "Date is required"),
  project: z.string().min(1, "Project is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().min(1, "Work description is required"),
  hours: z.coerce
    .number({ invalid_type_error: "Hours must be a number" })
    .min(0.01, "Hours must be greater than 0")
    .max(24, "Hours must be at most 24"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  remarks: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface EntryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry?: WorkEntry | null;
  defaultDate?: string;
  onSaved: () => void;
}

function computedHours(start?: string, end?: string): number | null {
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  if (s === null || e === null) return null;
  let diff = e - s;
  if (diff <= 0) diff += 24 * 60;
  return diff / 60;
}

export function EntryDrawer({
  open,
  onOpenChange,
  entry,
  defaultDate,
  onSaved,
}: EntryDrawerProps) {
  const [projectSuggestions, setProjectSuggestions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const defaultValues: FormValues = useMemo(
    () => ({
      workDate: entry?.workDate ?? defaultDate ?? todayISO(),
      project: entry?.project ?? "",
      category: entry?.category ?? "Development",
      description: entry?.description ?? "",
      hours: entry?.hours ?? 1,
      startTime: entry?.startTime ?? "",
      endTime: entry?.endTime ?? "",
      remarks: entry?.remarks ?? "",
    }),
    [entry, defaultDate]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const workDate = useWatch({ control, name: "workDate" });
  const startTime = useWatch({ control, name: "startTime" });
  const endTime = useWatch({ control, name: "endTime" });
  const hours = useWatch({ control, name: "hours" });

  useEffect(() => {
    if (open) reset(defaultValues);
  }, [open, reset, defaultValues]);

  useEffect(() => {
    const hours = computedHours(startTime, endTime);
    if (hours !== null && hours > 0 && hours <= 24) {
      setValue("hours", Math.round(hours * 100) / 100, { shouldValidate: true, shouldDirty: true });
    }
  }, [startTime, endTime, setValue]);

  const handleProjectChange = async (value: string) => {
    setValue("project", value);
    if (value.trim().length > 0) {
      try {
        const { projects } = await api.projects.list(value);
        setProjectSuggestions(projects.filter((p) => p.toLowerCase() !== value.toLowerCase()));
      } catch {
        setProjectSuggestions([]);
      }
    } else {
      setProjectSuggestions([]);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const payload = {
        workDate: values.workDate,
        project: values.project,
        category: values.category,
        description: values.description,
        hours: values.hours,
        startTime: values.startTime?.trim() || null,
        endTime: values.endTime?.trim() || null,
        remarks: values.remarks || null,
      };
      if (entry) {
        await api.entries.update(entry.id, payload);
        toast.success("Entry updated");
      } else {
        await api.entries.create(payload);
        toast.success("Entry added");
      }
      onSaved();
      onOpenChange(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save entry";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const isEditing = !!entry;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent aria-describedby="entry-drawer-desc">
        <DrawerHeader>
          <DrawerTitle>{isEditing ? "Edit Work Entry" : "Log Work"}</DrawerTitle>
          <DrawerDescription id="entry-drawer-desc">
            {isEditing ? "Update the details of your work entry." : "Record what you worked on."}
          </DrawerDescription>
        </DrawerHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <DrawerBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="workDate">Date</Label>
              <DateField
                id="workDate"
                value={workDate}
                invalid={!!errors.workDate}
                onChange={(iso) => setValue("workDate", iso, { shouldValidate: true, shouldDirty: true })}
              />
              {errors.workDate && <p className="text-sm text-red-500">{errors.workDate.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Task / Description</Label>
              <Textarea
                id="description"
                rows={3}
                {...register("description")}
                placeholder="What did you work on?"
                aria-invalid={!!errors.description}
              />
              {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="project">Project</Label>
                <Input
                  id="project"
                  {...register("project")}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  placeholder="e.g. Aptus Website"
                  list="entry-project-suggestions"
                  aria-autocomplete="list"
                  aria-invalid={!!errors.project}
                />
                <datalist id="entry-project-suggestions">
                  {projectSuggestions.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
                {errors.project && <p className="text-sm text-red-500">{errors.project.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select id="category" {...register("category")} aria-invalid={!!errors.category}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="startTime">Start time</Label>
                <TimeSelect
                  id="startTime"
                  value={startTime}
                  onChange={(v) => setValue("startTime", v, { shouldValidate: true, shouldDirty: true })}
                  invalid={!!errors.startTime}
                />
                {errors.startTime && <p className="text-sm text-red-500">{errors.startTime.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">End time</Label>
                <TimeSelect
                  id="endTime"
                  value={endTime}
                  onChange={(v) => setValue("endTime", v, { shouldValidate: true, shouldDirty: true })}
                  invalid={!!errors.endTime}
                />
                {errors.endTime && <p className="text-sm text-red-500">{errors.endTime.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hours">Hours spent</Label>
              <Input
                id="hours"
                type="number"
                readOnly
                tabIndex={-1}
                value={hours || ""}
                placeholder="Set start and end time"
                className="cursor-not-allowed bg-slate-50 dark:bg-slate-800/40"
                aria-invalid={!!errors.hours}
              />
              {errors.hours && <p className="text-sm text-red-500">{errors.hours.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Notes (optional)</Label>
              <Textarea
                id="remarks"
                rows={2}
                {...register("remarks")}
                placeholder="Optional remarks or deliverables…"
              />
            </div>
          </DrawerBody>

          <DrawerFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : isEditing ? "Save Changes" : "Add Entry"}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}