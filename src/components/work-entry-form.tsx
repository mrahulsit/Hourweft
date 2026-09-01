"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DateField } from "@/components/ui/date-field";
import { api } from "@/lib/api";
import { CATEGORIES, todayISO } from "@/lib/constants";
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
  remarks: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface WorkEntryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry?: WorkEntry | null;
  defaultDate?: string;
  onSaved: () => void;
}

export function WorkEntryForm({
  open,
  onOpenChange,
  entry,
  defaultDate,
  onSaved,
}: WorkEntryFormProps) {
  const [projectSuggestions, setProjectSuggestions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const defaultValues: FormValues = useMemo(
    () => ({
      workDate: entry?.workDate ?? defaultDate ?? todayISO(),
      project: entry?.project ?? "",
      category: entry?.category ?? "Development",
      description: entry?.description ?? "",
      hours: entry?.hours ?? 1,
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

  useEffect(() => {
    if (open) reset(defaultValues);
  }, [open, reset, defaultValues]);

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
        remarks: values.remarks || null,
      };
      if (entry) {
        await api.entries.update(entry.id, payload);
      } else {
        await api.entries.create(payload);
      }
      onSaved();
      onOpenChange(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{entry ? "Edit Work Entry" : "Add Work Entry"}</DialogTitle>
          <DialogDescription>
            {entry ? "Update the details of your work entry." : "Record the work you did for this day."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="workDate">Date</Label>
              <DateField
                id="workDate"
                value={workDate}
                invalid={!!errors.workDate}
                onChange={(iso) =>
                  setValue("workDate", iso, { shouldValidate: true, shouldDirty: true })
                }
              />
              {errors.workDate && (
                <p className="text-sm text-red-500">{errors.workDate.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                id="category"
                {...register("category")}
                aria-invalid={!!errors.category}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="project">Project</Label>
              <Input
                id="project"
                {...register("project")}
                onChange={(e) => handleProjectChange(e.target.value)}
                placeholder="e.g. Aptus Website"
                list="project-suggestions"
                aria-autocomplete="list"
              />
              <datalist id="project-suggestions">
                {projectSuggestions.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
              {errors.project && (
                <p className="text-sm text-red-500">{errors.project.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="hours">Hours Spent</Label>
              <Input
                id="hours"
                type="number"
                step="0.5"
                min="0.1"
                max="24"
                {...register("hours")}
                aria-invalid={!!errors.hours}
              />
              {errors.hours && (
                <p className="text-sm text-red-500">{errors.hours.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Task / Work Description</Label>
            <Textarea
              id="description"
              rows={3}
              {...register("description")}
              placeholder="Describe the work you did…"
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarks">Remarks / Deliverables</Label>
            <Textarea
              id="remarks"
              rows={2}
              {...register("remarks")}
              placeholder="Optional remarks or deliverables…"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : entry ? "Save Changes" : "Add Entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
