"use client";

import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function MobileTopBar() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 md:hidden">
      <div className="flex items-center gap-2">
        <Logo size={32} className="rounded-lg" />
        <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          WorkLog
        </span>
      </div>
      <ThemeToggle />
    </header>
  );
}