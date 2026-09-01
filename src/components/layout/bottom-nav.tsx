"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, CalendarDays, LayoutDashboard, Settings, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAddEntry } from "@/components/add-entry-provider";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/daily", label: "Daily", icon: CalendarDays },
  { href: "/timesheet", label: "Sheet", icon: Clock },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  const { openAdd } = useAddEntry();

  const items: (typeof NAV_ITEMS)[number][] = [...NAV_ITEMS];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 md:hidden">
      <div className="grid grid-cols-5">
        {items.slice(0, 2).map((item) => (
          <BottomNavItem key={item.href} item={item} active={pathname === item.href} />
        ))}

        <div className="relative flex items-center justify-center">
          <button
            onClick={() => openAdd()}
            aria-label="Add work entry"
            className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-[0_8px_24px_-6px_rgba(79,70,229,0.6)] transition-transform active:scale-95 dark:border-slate-900"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

        {items.slice(2).map((item) => (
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
        "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
        active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      )}
    >
      <item.icon className="h-5 w-5" />
      {item.label}
    </Link>
  );
}
