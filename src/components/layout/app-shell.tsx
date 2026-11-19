"use client";

import { AddEntryProvider } from "@/components/add-entry-provider";
import { CommandPalette } from "@/components/command-palette";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { SidebarProvider, useSidebar } from "@/components/layout/sidebar-context";
import { cn } from "@/lib/utils";

function AppContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();
  return (
    <div className="min-h-screen">
      <Sidebar />
      <MobileTopBar />
      <div
        className={cn(
          "transition-[padding] duration-200",
          collapsed ? "md:pl-[72px]" : "md:pl-[268px]"
        )}
      >
        <main className="mx-auto max-w-300 px-4 pb-28 pt-20 md:px-8 md:py-8 md:pb-12">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AddEntryProvider>
        <AppContent>{children}</AppContent>
        <CommandPalette />
      </AddEntryProvider>
    </SidebarProvider>
  );
}
