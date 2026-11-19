"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftToLine,
  ArrowRightToLine,
  CalendarDays,
  Clock3,
  LayoutDashboard,
  Search,
  Settings,
  UploadCloud,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { openSearch } from "@/components/command-palette";
import { Logo } from "@/components/logo";
import { ProfileMenu } from "@/components/profile-menu";
import { useSidebar } from "@/components/layout/sidebar-context";
import { Tooltip } from "@/components/ui/tooltip";

const PRIMARY_NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/daily", label: "Daily Work", icon: CalendarDays },
  { href: "/timesheet", label: "Timesheet", icon: Clock3 },
];

const SECONDARY_NAV = [
  { href: "/import", label: "Import", icon: UploadCloud },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();

  const renderItem = (item: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) => {
    const active = pathname === item.href;

    const link = (
      <Link
        key={item.href}
        href={item.href}
        aria-label={item.label}
        className={cn(
          "group relative flex items-center rounded-lg text-sm transition-colors",
          collapsed ? "mx-auto h-10 w-10 justify-center" : "gap-2.5 px-3 py-2",
          active
            ? "bg-brand-50 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
            : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        )}
      >
        <item.icon
          className={cn(
            "h-[18px] w-[18px] shrink-0 transition-colors",
            active
              ? "text-brand-600 dark:text-brand-400"
              : "text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300"
          )}
        />
        {!collapsed && item.label}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip key={item.href} content={item.label} side="right">
          {link}
        </Tooltip>
      );
    }

    return link;
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 z-50 hidden flex-col border-r border-border bg-card transition-[width] duration-200 md:flex",
        collapsed ? "w-[72px]" : "w-[268px]"
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-slate-100 dark:border-slate-800",
          collapsed ? "justify-center px-2" : "gap-2.5 px-4"
        )}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={toggle}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="group relative flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
          >
            <Logo size={28} className="rounded-lg transition-opacity group-hover:opacity-0" />
            <ArrowRightToLine className="absolute h-[18px] w-[18px] opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ) : (
          <>
            <Logo size={32} className="rounded-lg" />
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Hourweft
            </span>
            <button
              type="button"
              onClick={toggle}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="ml-auto flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <ArrowLeftToLine className="h-[18px] w-[18px]" />
            </button>
          </>
        )}
      </div>

      <nav className={cn("flex-1 overflow-y-auto py-3", collapsed ? "px-1" : "px-3")}>
        {collapsed ? (
          <Tooltip content="Search (Ctrl K)" side="right">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={openSearch}
            className="mb-3 flex h-9 w-full items-center gap-2.5 rounded-lg border border-border bg-page px-3 text-sm text-ink-muted transition-colors hover:border-slate-300 hover:text-ink dark:hover:border-slate-700"
          >
            <Search className="h-4 w-4" />
            <span>Search</span>
            <kbd className="ml-auto rounded border border-border bg-card px-1.5 py-0.5 font-sans text-[11px] font-medium">
              Ctrl K
            </kbd>
          </button>
        )}
        <div className="space-y-1">
          {PRIMARY_NAV.map(renderItem)}
        </div>
        <div className={cn("my-3 bg-slate-200 dark:bg-slate-800", collapsed ? "mx-auto h-px w-6" : "h-px")} />
        <div className="space-y-1">{SECONDARY_NAV.map(renderItem)}</div>
      </nav>

      <div className={cn("border-t border-slate-200 dark:border-slate-800", collapsed ? "p-2" : "p-2")}>
        {collapsed ? (
          <div className="flex justify-center">
            <ProfileMenu collapsed />
          </div>
        ) : (
          <ProfileMenu />
        )}
      </div>
    </aside>
  );
}