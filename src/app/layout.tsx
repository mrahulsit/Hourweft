import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/auth-provider";
import { AddEntryProvider } from "@/components/add-entry-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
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
      <body className="min-h-full bg-gray-50 font-sans text-gray-900">
        <AuthProvider>
          <AddEntryProvider>
            <div className="min-h-screen">
              <Sidebar />
              <div className="md:pl-60">
                <main className="mx-auto max-w-5xl px-4 py-6 pb-20 md:px-8 md:py-8 md:pb-8">
                  {children}
                </main>
              </div>
              <BottomNav />
            </div>
          </AddEntryProvider>
        </AuthProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
