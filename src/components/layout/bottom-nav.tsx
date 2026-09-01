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
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-gray-200 bg-white">
      <div className="grid grid-cols-5">
        {items.slice(0, 2).map((item) => (
          <BottomNavItem key={item.href} item={item} active={pathname === item.href} />
        ))}

        <div className="flex items-center justify-center">
          <button
            onClick={() => openAdd()}
            aria-label="Add work entry"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-transform active:scale-95"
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
        "flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors",
        active ? "text-blue-600" : "text-gray-500"
      )}
    >
      <item.icon className="h-5 w-5" />
      {item.label}
    </Link>
  );
}