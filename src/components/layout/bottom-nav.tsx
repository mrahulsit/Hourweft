"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock3, CalendarDays, LayoutDashboard, Settings, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAddEntry } from "@/components/add-entry-provider";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/daily", label: "Daily", icon: CalendarDays },
  { href: "/timesheet", label: "Sheet", icon: Clock3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  const { openAdd } = useAddEntry();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden">
      <div className="mx-auto flex max-w-lg items-stretch">
        {NAV_ITEMS.slice(0, 2).map((item) => (
          <BottomNavItem key={item.href} item={item} active={pathname === item.href} />
        ))}
        <div className="flex flex-1 items-center justify-center">
          <button
            onClick={() => openAdd()}
            aria-label="Add work entry"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition-transform active:scale-95"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
        {NAV_ITEMS.slice(2).map((item) => (
          <BottomNavItem key={item.href} item={item} active={pathname === item.href} />
        ))}
      </div>
    </nav>
  );
}

function BottomNavItem({
  item,
  active,
}: {
  item: (typeof NAV_ITEMS)[number];
  active: boolean;
}) {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
        active ? "text-brand-600 dark:text-brand-400" : "text-slate-500 dark:text-slate-400"
      )}
    >
      <item.icon className="h-5 w-5" />
      {item.label}
    </Link>
  );
}