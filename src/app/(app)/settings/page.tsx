"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { UserCircle2, Clock3, SlidersHorizontal, Sun } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { api } from "@/lib/api";
import { useTheme, type ThemePreference } from "@/lib/theme";
import { DEFAULT_TIMEZONE } from "@/lib/constants";

const schema = z.object({
  employeeName: z.string().max(100),
  defaultProject: z.string().max(100),
  timezone: z.string().min(1),
  standardHours: z.coerce
    .number({ invalid_type_error: "Must be a number" })
    .min(0.1, "Must be greater than 0")
    .max(24, "Must be at most 24"),
});

type Values = z.infer<typeof schema>;

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-start gap-3 space-y-0 p-5 pb-4 sm:p-6 sm:pb-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
          <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
        </div>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 border-t border-slate-100 p-5 pt-4 dark:border-slate-800 sm:p-6 sm:pt-5">
        {children}
      </CardContent>
    </Card>
  );
}

function SettingRow({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-6">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-slate-700 dark:text-slate-300 sm:w-44 sm:shrink-0">
        {label}
      </Label>
      <div className="sm:max-w-sm sm:flex-1">
        {children}
        {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [timezones, setTimezones] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { theme, setTheme } = useTheme();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeName: "",
      defaultProject: "",
      timezone: DEFAULT_TIMEZONE,
      standardHours: 8,
    },
  });

  useEffect(() => {
    api.settings
      .get()
      .then(({ settings, timezones }) => {
        reset({
          employeeName: settings.employeeName,
          defaultProject: settings.defaultProject,
          timezone: settings.timezone,
          standardHours: settings.standardHours,
        });
        setTimezones(timezones);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (values: Values) => {
    setSaving(true);
    try {
      await api.settings.update(values);
      toast.success("Settings saved");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        ))}
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-page-title text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile and preferences.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-4">
          <SectionCard icon={UserCircle2} title="Profile" description="Used as your display name and on exports.">
            <SettingRow label="Name" htmlFor="employeeName" error={errors.employeeName?.message}>
              <Input id="employeeName" placeholder="Your full name" {...register("employeeName")} />
            </SettingRow>
          </SectionCard>

          <SectionCard icon={Clock3} title="Timesheet" description="Defaults used when you log and export work.">
            <SettingRow label="Default project" htmlFor="defaultProject">
              <Input id="defaultProject" placeholder="e.g. Aptus Website" {...register("defaultProject")} />
            </SettingRow>
            <SettingRow label="Working hours / day" htmlFor="standardHours" error={errors.standardHours?.message}>
              <Input
                id="standardHours"
                type="number"
                step="any"
                min="0.1"
                max="24"
                {...register("standardHours")}
              />
            </SettingRow>
          </SectionCard>

          <SectionCard icon={SlidersHorizontal} title="Preferences" description="Regional formatting for your timesheet.">
            <SettingRow label="Timezone" htmlFor="timezone" error={errors.timezone?.message}>
              <Select id="timezone" {...register("timezone")}>
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </Select>
            </SettingRow>
          </SectionCard>

          <SectionCard icon={Sun} title="Appearance" description="Choose how WorkLog looks.">
            <SettingRow label="Theme">
              <SegmentedControl<ThemePreference>
                options={[
                  { label: "Light", value: "light" },
                  { label: "Dark", value: "dark" },
                  { label: "System", value: "system" },
                ]}
                value={theme}
                onChange={setTheme}
              />
            </SettingRow>
          </SectionCard>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}