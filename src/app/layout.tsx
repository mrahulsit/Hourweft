import type { Metadata } from "next";
import { Montserrat, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { Toaster } from "sonner";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WorkLog",
  description: "Personal work-log and timesheet tracker",
  icons: {
    icon: "/worklog-logo.png",
    shortcut: "/worklog-logo.png",
    apple: "/worklog-logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${montserrat.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#f8fafc] font-sans text-slate-900 transition-colors duration-200 dark:bg-[#0b1220] dark:text-slate-100" suppressHydrationWarning>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <Toaster position="top-right" richColors closeButton theme="system" />
      </body>
    </html>
  );
}