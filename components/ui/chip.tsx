import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ChipProps = {
  children: ReactNode;
  tone?: "neutral" | "accent" | "success" | "warning";
  className?: string;
};

const tones: Record<NonNullable<ChipProps["tone"]>, string> = {
  neutral:
    "bg-[color:color-mix(in_oklab,var(--panel-strong)_75%,white)] text-[color:color-mix(in_oklab,var(--ink)_80%,white)]",
  accent: "bg-accentSoft text-ink",
  success: "bg-[color:color-mix(in_oklab,var(--success)_16%,white)] text-ink",
  warning: "bg-[color:color-mix(in_oklab,var(--warning)_18%,white)] text-ink"
};

export function Chip({
  children,
  tone = "neutral",
  className
}: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em]",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
