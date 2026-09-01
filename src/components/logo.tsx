import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({
  size = 40,
  white = false,
  className,
}: {
  size?: number;
  white?: boolean;
  className?: string;
}) {
  return (
    <Image
      src="/worklog-logo.png"
      alt="WorkLog"
      width={size}
      height={size}
      className={cn(
        "shrink-0 object-contain",
        white && "brightness-0 invert",
        className
      )}
      priority
    />
  );
}