"use client";

import NextImage from "next/image";
import { cn } from "@/lib/utils";

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: "h-8 w-8 rounded-full text-[11px]",
  md: "h-9 w-9 rounded-full text-xs",
  lg: "h-16 w-16 rounded-full text-xl",
};

export function Avatar({ src, name, email, size = "md", className }: AvatarProps) {
  const fallback = (name?.[0] || email?.[0] || "W").toUpperCase();
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white ring-2 ring-white dark:ring-slate-800",
        SIZES[size],
        className
      )}
    >
      {src ? (
        <NextImage src={src} alt="Profile" fill unoptimized className="object-cover" />
      ) : (
        fallback
      )}
    </div>
  );
}