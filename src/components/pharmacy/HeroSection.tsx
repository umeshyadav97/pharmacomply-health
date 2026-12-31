import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock3, FileCheck2, ShieldCheck, UserRound } from "lucide-react";
import { getPharmacyStockHref } from "@/lib/navigation";
import type { Pharmacy, StockFreshnessState } from "@/types/pharmacy";

type HeroSectionProps = {
  pharmacy: Pharmacy;
  totalPublishedRecords: number;
  freshness: StockFreshnessState;
  isSubdomainMode?: boolean;
};

export function HeroSection({
  pharmacy,
  totalPublishedRecords,
  freshness,
  isSubdomainMode = false,
}: HeroSectionProps) {
  const licenceCount = pharmacy.licences.length;
  const stockHref = getPharmacyStockHref(pharmacy.slug, isSubdomainMode);

  return (
    <section id="overview" className="bg-white pt-1 pb-3 md:pt-2 md:pb-4">
      <div className="page-container">
        <div
          className="relative overflow-hidden rounded-[22px] md:rounded-[28px] bg-primary-dark text-white shadow-hero"
          style={{
            backgroundImage:
              "radial-gradient(60% 88% at 70% 56%, color-mix(in srgb, var(--color-secondary) 28%, var(--color-primary-dark)) 0%, var(--color-primary-dark) 72%)",
          }}
        >
          {/* Subtle top-left ambient depth & delicate dot texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 emerald-grid-accent opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(45% 65% at 12% 18%, rgba(255,255,255,0.06) 0%, transparent 65%)",
            }}
          />

          {/* Decorative low-opacity watermark tucked directly below the text column */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute left-5 sm:left-8 md:left-10 lg:left-12 bottom-[-0.04em] z-0 overflow-hidden"
          >
            <span className="block font-extrabold uppercase tracking-[0.04em] leading-[0.8] text-white/[0.08] whitespace-nowrap text-[clamp(2.8rem,9.2vw,7.5rem)]">
              PHARMACY
            </span>
          </div>

          <div className="relative px-5 sm:px-8 md:px-10 lg:px-12 pt-5 sm:pt-6 lg:pt-3">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-4 lg:gap-6">
              {/* Left side — tightly padded text content */}
              <div className="lg:col-span-6 relative z-20 min-w-0 lg:self-center pt-1 pb-2 lg:py-7 xl:py-8">
                <p className="inline-flex items-center gap-2 text-[11px] sm:text-[11.5px] font-semibold tracking-[0.12em] uppercase text-mint/90 mb-2">
                  <ShieldCheck
                    className="h-3.5 w-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>Public Pharmacy Information</span>
                </p>

                <h1 className="text-[28px] sm:text-[36px] lg:text-[42px] xl:text-[46px] font-extrabold tracking-[-0.028em] leading-[1.08] text-white text-balance max-w-xl">
                  {pharmacy.name}
                </h1>

                <p className="mt-2.5 max-w-lg text-[14px] sm:text-[15px] leading-relaxed text-mint/90">
                  Official public record covering drug licence details, registered pharmacist
                  credentials, and published medicine stock updates.
                </p>

                <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <Link
                    href={stockHref}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-bold text-primary-dark whitespace-nowrap shadow-[0_10px_24px_-10px_rgba(0,0,0,0.3)] transition-all duration-200 hover:bg-mint hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>View Medicine Stock</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <a
                    href="#details"
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-full border border-white/45 bg-white/[0.06] px-5 py-2.5 text-[14px] font-semibold text-white whitespace-nowrap backdrop-blur-sm transition-all duration-200 hover:bg-white/15 hover:border-white/75"
                  >
                    <span>View Pharmacy Details</span>
                  </a>
                </div>

                <div className="mt-5 pt-3 border-t border-white/20 max-w-lg flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] sm:text-[13px] font-medium text-mint/90">
                  <span className="tabular-nums">
                    {licenceCount} {licenceCount === 1 ? "licence listed" : "licences listed"}
                  </span>
                  <span className="tabular-nums">
                    {totalPublishedRecords}{" "}
                    {totalPublishedRecords === 1
                      ? "published medicine"
                      : "published medicines"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3
                      className="h-3.5 w-3.5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      {freshness.status === "unpublished"
                        ? "Stock not published yet"
                        : `Updated ${freshness.lastUpdatedDisplay}`}
                    </span>
                  </span>
                </div>
              </div>

              {/* Right side — centered doctor cutout + animated floating badges */}
              <div className="lg:col-span-6 relative z-10 min-w-0 flex justify-center items-end self-end">
                <div className="relative flex justify-center items-end w-full max-w-[460px] mx-auto">
                  {/* Animated floating badge: Drug Licences */}
                  <div className="hidden md:flex animate-float-a absolute top-5 left-0 lg:left-2 z-20 items-center gap-2.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-border px-3 py-2 shadow-float">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
                      <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-bold text-ink leading-tight">
                        Drug Licences
                      </p>
                      <p className="text-[10.5px] font-medium text-muted leading-tight mt-0.5 tabular-nums">
                        {licenceCount} {licenceCount === 1 ? "record" : "records"}
                      </p>
                    </div>
                  </div>

                  <Image
                    src="/images/hero-doctor-cutout.png"
                    alt="Smiling healthcare professional pointing to a medicine bottle"
                    width={730}
                    height={960}
                    priority
                    className="h-[250px] sm:h-[295px] lg:h-[345px] xl:h-[370px] w-auto max-w-full object-contain object-bottom drop-shadow-[0_14px_26px_rgba(4,40,31,0.22)] select-none pointer-events-none"
                  />

                  {/* Animated floating card: Registered Pharmacist & Medicine Stock */}
                  <div className="hidden md:flex animate-float-b absolute bottom-3 right-0 lg:right-1 z-20 flex-col gap-1.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-border p-3 shadow-float min-w-[195px] max-w-[230px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                        <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-ink leading-tight">
                          Registered Pharmacist
                        </p>
                        <p className="text-[10px] text-muted leading-tight mt-0.5 truncate">
                          {pharmacy.pharmacist.fullName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2.5 pt-1.5 border-t border-border">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-dark">
                        <Clock3 className="h-3 w-3 text-secondary" aria-hidden="true" />
                        Medicine Stock
                      </span>
                      <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-primary-dark tabular-nums whitespace-nowrap">
                        {totalPublishedRecords}{" "}
                        {totalPublishedRecords === 1 ? "item" : "items"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
