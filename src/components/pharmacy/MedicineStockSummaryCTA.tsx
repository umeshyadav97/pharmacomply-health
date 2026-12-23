import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, Package, RefreshCw } from "lucide-react";
import { StockFreshnessIndicator } from "@/components/medicine-stock/StockFreshnessIndicator";
import type { Pharmacy, StockFreshnessState } from "@/types/pharmacy";

type MedicineStockSummaryCTAProps = {
  pharmacy: Pharmacy;
  totalPublishedRecords: number;
  freshness: StockFreshnessState;
};

export function MedicineStockSummaryCTA({
  pharmacy,
  totalPublishedRecords,
  freshness,
}: MedicineStockSummaryCTAProps) {
  const updateFrequency =
    pharmacy.websiteSettings.stockUpdateFrequency ?? pharmacy.stockMeta.updateFrequency ?? "Weekly";

  return (
    <section
      id="stock"
      aria-label="Medicine stock disclosure overview"
      className="py-12 md:py-16 bg-surface border-y border-border"
    >
      <div className="page-container">
        <div className="overflow-hidden rounded-[28px] border border-primary/15 bg-white shadow-card p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Copy + CTA */}
            <div className="lg:col-span-7 min-w-0">
              <p className="inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-primary mb-2.5">
                <ClipboardList className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Dedicated Stock Disclosure Page</span>
              </p>

              <h2 className="section-title font-bold text-ink">
                Medicine Stock Information
              </h2>

              <p className="mt-2.5 max-w-xl text-[14.5px] sm:text-[15.5px] leading-relaxed text-muted">
                Browse this pharmacy&apos;s published weekly medicine stock table with search,
                category and dosage filters, availability status, and the latest update date.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                <Link
                  href={`/p/${pharmacy.slug}/medicine-stock`}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-[15px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(7,91,70,0.42)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.98]"
                >
                  <span>View Medicine Stock</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <span className="text-[12.5px] text-muted text-center sm:text-left">
                  Opens the full searchable stock table
                </span>
              </div>
            </div>

            {/* Compact summary stats */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 min-w-0">
              <div className="flex items-center gap-3 rounded-2xl bg-mint-surface border border-primary/15 p-4 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Published Records
                  </p>
                  <p className="text-[16px] font-bold text-ink mt-0.5">
                    {totalPublishedRecords}{" "}
                    {totalPublishedRecords === 1 ? "medicine" : "medicines"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-mint-surface border border-primary/15 p-4 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <CalendarDays className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Last Updated
                  </p>
                  <p className="text-[15px] font-bold text-ink mt-0.5 wrap-anywhere">
                    {freshness.lastUpdatedDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-mint-surface border border-primary/15 p-4 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <RefreshCw className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Update Frequency
                  </p>
                  <p className="text-[15px] font-bold text-ink mt-0.5">{updateFrequency}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <StockFreshnessIndicator freshness={freshness} />
          </div>
        </div>
      </div>
    </section>
  );
}
