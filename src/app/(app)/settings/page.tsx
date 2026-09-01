"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { useTheme } from "@/lib/theme";
import { DEFAULT_TIMEZONE } from "@/lib/constants";

const settingsSchema = z.object({
  employeeName: z.string().max(100),
  defaultProject: z.string().max(100),
  timezone: z.string().min(1),
  standardHours: z.coerce
    .number({ invalid_type_error: "Must be a number" })
    .min(0.1, "Must be greater than 0")
    .max(24, "Must be at most 24"),
  theme: z.enum(["light", "dark", "system"]),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const [timezones, setTimezones] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { setTheme } = useTheme();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      employeeName: "",
      defaultProject: "",
      timezone: DEFAULT_TIMEZONE,
      standardHours: 8,
      theme: "system",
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
          theme: settings.theme,
        });
        setTimezones(timezones);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (values: SettingsFormValues) => {
    setSaving(true);
    try {
      await api.settings.update(values);
      setTheme(values.theme);
      toast.success("Settings saved");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Configure your preferences"
        showAdd={false}
      />

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>
              Used in exports and to personalize your timesheet.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="employeeName">Employee Name</Label>
                <Input
                  id="employeeName"
                  placeholder="Your full name"
                  {...register("employeeName")}
                />
                {errors.employeeName && (
                  <p className="text-sm text-red-500">{errors.employeeName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="defaultProject">Default Project</Label>
                <Input
                  id="defaultProject"
                  placeholder="e.g. Aptus Website"
                  {...register("defaultProject")}
                />
                {errors.defaultProject && (
                  <p className="text-sm text-red-500">{errors.defaultProject.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select id="timezone" {...register("timezone")}>
                  {timezones.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </Select>
                {errors.timezone && (
                  <p className="text-sm text-red-500">{errors.timezone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="standardHours">Standard Daily Hours</Label>
                <Input
                  id="standardHours"
                  type="number"
                  step="0.5"
                  min="0.1"
                  max="24"
                  {...register("standardHours")}
                />
                {errors.standardHours && (
                  <p className="text-sm text-red-500">{errors.standardHours.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="theme">Appearance</Label>
                <Select id="theme" {...register("theme")}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </Select>
                {errors.theme && (
                  <p className="text-sm text-red-500">{errors.theme.message}</p>
                )}
              </div>

              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save Settings"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
