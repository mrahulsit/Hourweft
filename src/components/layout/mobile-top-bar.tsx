"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/components/auth/auth-provider";

export function MobileTopBar() {
  const pathname = usePathname();
  const { user } = useAuth();
  if (pathname === "/login") return null;

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 md:hidden">
      <div className="flex items-center gap-2">
        <Logo size={32} className="rounded-lg" />
        <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          WorkLog
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-[11px] font-bold text-white">
          {user?.image ? (
            <Image src={user.image} alt="Profile" fill unoptimized className="object-cover" />
          ) : (
            (user?.name?.[0] || user?.email?.[0] || "W").toUpperCase()
          )}
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}