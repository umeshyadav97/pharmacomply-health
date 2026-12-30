import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { StockFreshnessState } from "@/types/pharmacy";

type StockFreshnessIndicatorProps = {
  freshness: StockFreshnessState;
  compact?: boolean;
};

export function StockFreshnessIndicator({
  freshness,
  compact = false,
}: StockFreshnessIndicatorProps) {
  const tone =
    freshness.status === "current"
      ? "available"
      : freshness.status === "update-due"
        ? "amber"
        : "neutral";

  const Icon =
    freshness.status === "current"
      ? CheckCircle2
      : freshness.status === "update-due"
        ? AlertTriangle
        : Clock3;

  const iconColor =
    freshness.status === "current"
      ? "text-[var(--status-available-text)]"
      : freshness.status === "update-due"
        ? "text-[var(--status-limited-text)]"
        : "text-muted";

  if (compact) {
    return (
      <Badge tone={tone}>
        <Icon className={`h-3.5 w-3.5 shrink-0 ${iconColor}`} aria-hidden="true" />
        <span>{freshness.label}</span>
      </Badge>
    );
  }

  const bannerClasses =
    freshness.status === "current"
      ? "bg-[var(--status-available-bg)] border-[var(--status-available-border)] text-[var(--status-available-text)]"
      : freshness.status === "update-due"
        ? "bg-[var(--status-limited-bg)] border-[var(--status-limited-border)] text-[var(--status-limited-text)]"
        : "bg-surface border-border text-muted";

  return (
    <div
      className={`flex items-start sm:items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 sm:px-4 ${bannerClasses}`}
      role={freshness.status === "update-due" ? "alert" : "status"}
    >
      <Icon className={`h-4 w-4 shrink-0 mt-0.5 sm:mt-0 ${iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2.5 sm:gap-y-1 text-[12.5px] leading-snug">
        <span className="inline-flex items-center gap-2 font-bold whitespace-nowrap">
          <span>Last Updated: {freshness.lastUpdatedDisplay}</span>
          <Badge tone={tone}>{freshness.label}</Badge>
        </span>
        <span className="hidden sm:inline opacity-90">{freshness.summary}</span>
      </div>
    </div>
  );
}
