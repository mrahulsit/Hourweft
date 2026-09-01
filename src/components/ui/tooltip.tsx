"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface TooltipProps {
  children: React.ReactNode;
  content?: string;
  side?: "right" | "top" | "bottom";
}

interface Pos {
  x: number;
  y: number;
}

export function Tooltip({ children, content, side = "right" }: TooltipProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const [pos, setPos] = useState<Pos | null>(null);

  const show = useCallback(() => {
    const el = hostRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (side === "right") {
      setPos({ x: r.right + 8, y: r.top + r.height / 2 });
    } else if (side === "top") {
      setPos({ x: r.left + r.width / 2, y: r.top - 8 });
    } else {
      setPos({ x: r.left + r.width / 2, y: r.bottom + 8 });
    }
  }, [side]);

  const hide = useCallback(() => setPos(null), []);

  if (!content) return <>{children}</>;

  return (
    <span
      ref={hostRef}
      className="block w-full"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {pos &&
        createPortal(
          <span
            role="tooltip"
            className={cn(
              "pointer-events-none fixed z-[70] whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white shadow-sm dark:bg-slate-100 dark:text-slate-900",
              side === "right" && "-translate-y-1/2",
              (side === "top" || side === "bottom") && "-translate-x-1/2"
            )}
            style={side === "right" ? { left: pos.x, top: pos.y } : { left: pos.x, top: pos.y }}
          >
            {content}
          </span>,
          document.body
        )}
    </span>
  );
}

export function TooltipTrigger({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function TooltipContent({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}