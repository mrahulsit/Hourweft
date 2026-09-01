import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { AuthProvider } from "@/components/auth/auth-provider";
import { AddEntryProvider } from "@/components/add-entry-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WorkLog",
  description: "Personal work-log and timesheet tracker",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#f8fafc] font-sans text-slate-900 transition-colors duration-200 dark:bg-[#0b1220] dark:text-slate-100">
        <ThemeProvider>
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
        </ThemeProvider>
        <Toaster position="top-right" richColors closeButton theme="system" />
      </body>
    </html>
  );
}