import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  MapPin,
  Package,
  RefreshCw,
} from "lucide-react";
import { getPharmacyHomeHref } from "@/lib/navigation";
import { StockFreshnessIndicator } from "@/components/medicine-stock/StockFreshnessIndicator";
import type { Pharmacy, StockFreshnessState } from "@/types/pharmacy";

type MedicineStockHeaderProps = {
  pharmacy: Pharmacy;
  totalRecords: number;
  freshness: StockFreshnessState;
  isSubdomainMode?: boolean;
};

export function MedicineStockHeader({
  pharmacy,
  totalRecords,
  freshness,
  isSubdomainMode = false,
}: MedicineStockHeaderProps) {
  const homeHref = getPharmacyHomeHref(pharmacy.slug, isSubdomainMode);
  const updateFrequency =
    pharmacy.websiteSettings.stockUpdateFrequency ?? pharmacy.stockMeta.updateFrequency ?? "Weekly";

  return (
    <section className="pt-3 pb-4 md:pt-4 md:pb-5 bg-white border-b border-border">
      <div className="page-container">
        {/* Compact Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-[12px] sm:text-[12.5px] text-muted">
            <li>
              <Link
                href={homeHref}
                className="font-medium text-primary hover:text-primary-dark transition-colors"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-muted/70" />
            </li>
            <li className="font-semibold text-ink" aria-current="page">
              Medicine Stock Information
            </li>
          </ol>
        </nav>

        {/* Compact Emerald Header Card (~30% shorter than previous hero) */}
        <div className="relative overflow-hidden rounded-[22px] md:rounded-[26px] bg-primary-dark text-white shadow-hero px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
          <div
            className="pointer-events-none absolute inset-0 emerald-grid-accent opacity-45"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-20 -right-20 h-52 w-52 rounded-full bg-secondary/25 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            {/* Title, Pharmacy Name & Address */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Link
                  href={homeHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-2.5 py-1 text-[11.5px] font-semibold text-mint hover:bg-white/20 transition-colors"
                >
                  <ArrowLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Pharmacy Profile</span>
                </Link>
                <StockFreshnessIndicator freshness={freshness} compact />
              </div>

              <h1 className="text-[clamp(1.45rem,2.4vw,2.15rem)] font-extrabold leading-tight tracking-[-0.028em] text-white">
                Medicine Stock Information
              </h1>

              <div className="mt-1.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-4 gap-y-1 text-[12.5px] sm:text-[13px] text-mint/90">
                <span className="font-bold text-white wrap-anywhere">{pharmacy.name}</span>
                <span className="inline-flex items-start sm:items-center gap-1.5 min-w-0 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-accent mt-0.5 sm:mt-0" aria-hidden="true" />
                  <span className="leading-snug">{pharmacy.contact.address}</span>
                </span>
              </div>
            </div>

            {/* Compact 3-stat summary strip: 2+1 on tiny mobile, 3-across on 431px+ */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 shrink-0 lg:w-[460px] xl:w-[500px]">
              <div className="flex items-center gap-2.5 rounded-2xl bg-white/10 border border-white/18 backdrop-blur-sm px-3 py-2 sm:py-2.5 min-w-0">
                <span className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                  <Package className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-mint/75 truncate">
                    Total Records
                  </p>
                  <p className="text-[15.5px] sm:text-[16px] font-bold text-white leading-tight mt-0.5 tabular-nums">
                    {totalRecords}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl bg-white/10 border border-white/18 backdrop-blur-sm px-3 py-2 sm:py-2.5 min-w-0">
                <span className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-mint/75 truncate">
                    Frequency
                  </p>
                  <p className="text-[14px] sm:text-[13.5px] font-bold text-white leading-tight mt-0.5">
                    {updateFrequency}
                  </p>
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5 rounded-2xl bg-white/10 border border-white/18 backdrop-blur-sm px-3 py-2 sm:py-2.5 min-w-0">
                <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                  <CalendarDays className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-mint/75 truncate">
                    Last Updated
                  </p>
                  <p className="text-[13.5px] font-bold text-white leading-tight mt-0.5 wrap-anywhere">
                    {freshness.lastUpdatedDisplay}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact freshness detail bar */}
        <div className="mt-3">
          <StockFreshnessIndicator freshness={freshness} />
        </div>
      </div>
    </section>
  );
}
