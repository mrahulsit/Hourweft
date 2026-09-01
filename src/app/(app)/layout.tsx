import { AuthProvider } from "@/components/auth/auth-provider";
import { AddEntryProvider } from "@/components/add-entry-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AddEntryProvider>
        <div className="min-h-screen">
          <Sidebar />
          <MobileTopBar />
          <div className="md:pl-60">
            <main className="mx-auto max-w-5xl px-4 pb-24 pt-20 md:px-8 md:py-8 md:pb-8">
              {children}
            </main>
          </div>
          <BottomNav />
        </div>
      </AddEntryProvider>
    </AuthProvider>
  );
}