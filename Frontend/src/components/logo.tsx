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
      src={white ? "/hourweft-logo-white.png" : "/master-hourweft-logo.png"}
      alt="Hourweft"
      width={size}
      height={size}
      className={cn("shrink-0 object-contain", className)}
      priority
    />
  );
}