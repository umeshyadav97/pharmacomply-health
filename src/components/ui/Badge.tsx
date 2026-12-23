import type { ReactNode } from "react";

export type BadgeTone =
  | "mint"
  | "brand"
  | "emerald"
  | "available"
  | "amber"
  | "accent"
  | "neutral"
  | "danger"
  | "light";

/**
 * - `brand` / `mint` / `emerald`: follow the active pharmacy's dynamic theme colors.
 * - `available` / `amber` / `danger`: fixed semantic status colors (NEVER overridden by pharmacy theme).
 */
const TONE_CLASSES: Record<BadgeTone, string> = {
  mint: "bg-mint text-primary-dark border border-primary/20",
  brand: "bg-mint text-primary-dark border border-primary/20",
  emerald: "bg-primary text-white border border-transparent",
  available:
    "bg-[var(--status-available-bg)] text-[var(--status-available-text)] border border-[var(--status-available-border)]",
  amber:
    "bg-[var(--status-limited-bg)] text-[var(--status-limited-text)] border border-[var(--status-limited-border)]",
  accent: "bg-accent text-[#3c3008] border border-transparent",
  neutral: "bg-surface text-muted border border-border",
  danger:
    "bg-[var(--status-out-bg)] text-[var(--status-out-text)] border border-[var(--status-out-border)]",
  light: "bg-white/15 text-white border border-white/25 backdrop-blur-sm",
};

type BadgeProps = {
  tone?: BadgeTone;
  dotColor?: string;
  className?: string;
  children: ReactNode;
};

export function Badge({ tone = "mint", dotColor, className = "", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold leading-none tracking-[0.01em] whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {dotColor ? (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: dotColor }}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}
