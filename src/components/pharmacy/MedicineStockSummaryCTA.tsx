import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, Package, RefreshCw } from "lucide-react";
import { getPharmacyStockHref } from "@/lib/navigation";
import { StockFreshnessIndicator } from "@/components/medicine-stock/StockFreshnessIndicator";
import type { Pharmacy, StockFreshnessState } from "@/types/pharmacy";

type MedicineStockSummaryCTAProps = {
  pharmacy: Pharmacy;
  totalPublishedRecords: number;
  freshness: StockFreshnessState;
  isSubdomainMode?: boolean;
};

export function MedicineStockSummaryCTA({
  pharmacy,
  totalPublishedRecords,
  freshness,
  isSubdomainMode = false,
}: MedicineStockSummaryCTAProps) {
  const stockHref = getPharmacyStockHref(pharmacy.slug, isSubdomainMode);
  const updateFrequency =
    pharmacy.websiteSettings.stockUpdateFrequency ?? pharmacy.stockMeta.updateFrequency ?? "Weekly";

  return (
    <section
      id="stock"
      aria-label="Medicine Stock Information"
      className="py-10 md:py-12 bg-surface border-y border-border scroll-mt-20"
    >
      <div className="page-container">
        <div className="rounded-[26px] border border-primary/15 bg-white shadow-card p-5 sm:p-7 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Copy + Primary CTA */}
            <div className="lg:col-span-7 min-w-0">
              <h2 className="section-title font-bold text-ink flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
                  <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span>Medicine Stock Information</span>
              </h2>

              <p className="mt-2 max-w-xl text-[14.5px] sm:text-[15px] leading-relaxed text-muted">
                Browse this pharmacy&apos;s published medicine stock information, including
                availability and the latest update details.
              </p>

              <div className="mt-5">
                <Link
                  href={stockHref}
                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-[14.5px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(7,91,70,0.42)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.98]"
                >
                  <span>View Medicine Stock</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Compact 3-stat strip */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 min-w-0">
              <div className="flex items-center gap-3 rounded-2xl bg-mint-surface border border-primary/15 px-4 py-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <Package className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] font-medium text-muted">
                    Published medicine records
                  </p>
                  <p className="text-[15.5px] font-bold text-ink tabular-nums">
                    {totalPublishedRecords}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-mint-surface border border-primary/15 px-4 py-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] font-medium text-muted">Last updated</p>
                  <p className="text-[14.5px] font-bold text-ink wrap-anywhere">
                    {freshness.lastUpdatedDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-mint-surface border border-primary/15 px-4 py-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] font-medium text-muted">Update frequency</p>
                  <p className="text-[14.5px] font-bold text-ink">{updateFrequency}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <StockFreshnessIndicator freshness={freshness} />
          </div>
        </div>
      </div>
    </section>
  );
}
