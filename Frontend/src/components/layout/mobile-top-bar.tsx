"use client";

import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { openSearch } from "@/components/command-palette";
import { Logo } from "@/components/logo";
import { Avatar } from "@/components/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/components/auth/auth-provider";

export function MobileTopBar() {
  const pathname = usePathname();
  const { user } = useAuth();
  if (pathname === "/login") return null;

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-border/80 bg-page/70 px-4 backdrop-blur-md md:hidden">
      <div className="flex items-center gap-2">
        <Logo size={32} className="rounded-lg" />
        <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Hourweft
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Search className="h-[18px] w-[18px]" />
        </button>
        <Avatar src={user?.image} name={user?.name} email={user?.email} size="sm" />
        <ThemeToggle />
      </div>
    </header>
  );
}