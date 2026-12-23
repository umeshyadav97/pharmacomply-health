import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { StockStatus } from "@/types/pharmacy";

export const STOCK_STATUS_DESCRIPTIONS: Record<
  StockStatus,
  { label: string; description: string; tone: BadgeTone; dotColor: string }
> = {
  Available: {
    label: "Available",
    description: "Listed as available in the latest published update.",
    tone: "available",
    dotColor: "var(--status-available-dot)",
  },
  "Limited Stock": {
    label: "Limited Stock",
    description: "Listed as limited in the latest published update.",
    tone: "amber",
    dotColor: "var(--status-limited-dot)",
  },
  "Out of Stock": {
    label: "Out of Stock",
    description: "Listed as unavailable in the latest published update.",
    tone: "danger",
    dotColor: "var(--status-out-dot)",
  },
};

type StockAvailabilityBadgeProps = {
  status: StockStatus;
};

export function StockAvailabilityBadge({ status }: StockAvailabilityBadgeProps) {
  const config = STOCK_STATUS_DESCRIPTIONS[status];
  return (
    <span title={config.description} className="inline-flex">
      <Badge tone={config.tone} dotColor={config.dotColor}>
        {config.label}
      </Badge>
    </span>
  );
}

export function StockAvailabilityLegend() {
  const items = [
    STOCK_STATUS_DESCRIPTIONS.Available,
    STOCK_STATUS_DESCRIPTIONS["Limited Stock"],
    STOCK_STATUS_DESCRIPTIONS["Out of Stock"],
  ];

  return (
    <div
      aria-label="Stock availability legend"
      className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-border bg-white px-4 py-2.5 text-[12px] text-muted"
    >
      <span className="font-semibold text-ink">Status guide:</span>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2 min-w-0">
          <Badge tone={item.tone} dotColor={item.dotColor}>
            {item.label}
          </Badge>
          <span className="hidden sm:inline leading-snug">{item.description}</span>
        </span>
      ))}
    </div>
  );
}
