import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock3, FileCheck2, ShieldCheck, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import type { Pharmacy, StockFreshnessState } from "@/types/pharmacy";

type HeroSectionProps = {
  pharmacy: Pharmacy;
  totalPublishedRecords: number;
  freshness: StockFreshnessState;
};

export function HeroSection({
  pharmacy,
  totalPublishedRecords,
  freshness,
}: HeroSectionProps) {
  const licenceCount = pharmacy.licences.length;

  return (
    <section id="overview" className="pt-2 pb-5 md:pt-3 md:pb-6">
      <div className="page-container">
        <div className="relative overflow-hidden rounded-[22px] md:rounded-[30px] bg-primary-dark text-white shadow-hero">
          {/* Subtle atmospheric emerald texture */}
          <div
            className="pointer-events-none absolute inset-0 emerald-grid-accent opacity-50"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-secondary/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-primary/40 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10 px-5 py-7 sm:px-8 sm:py-9 md:px-10 md:py-11 lg:px-12 lg:py-12">
            {/* Left copy */}
            <div className="lg:col-span-6 min-w-0 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-3 py-1 mb-4 backdrop-blur-sm">
                <span
                  className="h-2 w-2 rounded-full bg-accent shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[11.5px] font-semibold tracking-[0.04em] text-mint">
                  Public Pharmacy Profile
                </span>
              </div>

              <h1 className="hero-title font-extrabold text-white text-balance">
                Your Pharmacy Information,{" "}
                <span className="text-mint/95">Clearly Accessible.</span>
              </h1>

              <p className="mt-3.5 md:mt-4 max-w-xl text-[14.5px] sm:text-[15.5px] md:text-[16px] leading-relaxed text-mint/90">
                View pharmacy licence details, registered pharmacist information and the latest
                published medicine stock updates.
              </p>

              <div className="mt-6 flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-3">
                <Link
                  href={`/p/${pharmacy.slug}/medicine-stock`}
                  className="inline-flex min-h-[48px] w-full md:w-auto items-center justify-center gap-2.5 rounded-full bg-white border border-white/80 px-6 py-3 text-[15px] font-bold text-primary-dark whitespace-nowrap shadow-[0_10px_24px_-10px_rgba(0,0,0,0.22)] transition-all duration-200 hover:bg-mint active:scale-[0.98]"
                >
                  <span>View Medicine Stock</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <ButtonLink
                  href="#details"
                  variant="outline-light"
                  size="lg"
                  className="w-full md:w-auto"
                >
                  <span>View Pharmacy Details</span>
                </ButtonLink>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-mint/90">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span className="wrap-anywhere">{pharmacy.name}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>
                    {freshness.status === "unpublished"
                      ? "Stock not published yet"
                      : `Last updated ${freshness.lastUpdatedDisplay}`}
                  </span>
                </span>
              </div>
            </div>

            {/* Right visual card with strictly dynamic info overlays */}
            <div className="lg:col-span-6 min-w-0 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[520px] lg:max-w-none">
                <div className="relative overflow-hidden rounded-[20px] md:rounded-[26px] bg-mint-surface border border-white/25 shadow-[0_24px_50px_-16px_rgba(4,40,31,0.45)] aspect-[4/3]">
                  <Image
                    src="/images/pharmacy-hero.jpg"
                    alt={`Illustration representing public pharmacy information for ${pharmacy.name}`}
                    fill
                    priority
                    sizes="(max-width: 767px) 92vw, (max-width: 1023px) 520px, 560px"
                    className="object-cover"
                  />

                  {/* Dynamic floating pill: Licences */}
                  <div className="hidden md:flex animate-float-a absolute top-4 left-4 items-center gap-2.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-border px-3.5 py-2.5 shadow-float">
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

                  {/* Dynamic floating summary: Pharmacist & Medicine Stock */}
                  <div className="hidden md:flex animate-float-b absolute bottom-4 right-4 flex-col gap-2 rounded-2xl bg-white/96 backdrop-blur-sm border border-border p-3.5 shadow-float min-w-[205px] max-w-[250px]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                        <UserRound className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-bold text-ink leading-tight">
                          Registered Pharmacist
                        </p>
                        <p className="text-[10.5px] text-muted leading-tight mt-0.5 truncate">
                          {pharmacy.pharmacist.fullName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-primary-dark">
                        <Clock3 className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        Medicine Stock
                      </span>
                      <span className="rounded-full bg-mint px-2 py-0.5 text-[10.5px] font-bold text-primary-dark tabular-nums whitespace-nowrap">
                        {totalPublishedRecords}{" "}
                        {totalPublishedRecords === 1 ? "item" : "items"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mobile compact dynamic summary row below visual (zero overlap) */}
                <div className="mt-3 grid grid-cols-3 gap-2 md:hidden">
                  <div className="rounded-2xl bg-white/12 border border-white/20 px-2 py-2 text-center backdrop-blur-sm">
                    <p className="text-[13px] font-bold text-white leading-tight tabular-nums">
                      {licenceCount}
                    </p>
                    <p className="text-[10.5px] text-mint/90 leading-tight mt-0.5">
                      {licenceCount === 1 ? "Licence" : "Licences"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/12 border border-white/20 px-2 py-2 text-center backdrop-blur-sm">
                    <UserRound className="h-3.5 w-3.5 text-accent mx-auto mb-0.5" aria-hidden="true" />
                    <p className="text-[10.5px] text-mint/90 leading-tight">Pharmacist</p>
                  </div>
                  <div className="rounded-2xl bg-white/12 border border-white/20 px-2 py-2 text-center backdrop-blur-sm">
                    <p className="text-[13px] font-bold text-white leading-tight tabular-nums">
                      {totalPublishedRecords}
                    </p>
                    <p className="text-[10.5px] text-mint/90 leading-tight mt-0.5">
                      Medicines
                    </p>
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
