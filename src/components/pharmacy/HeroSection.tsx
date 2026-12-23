import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock3, FileCheck2, ShieldCheck, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import type { Pharmacy } from "@/types/pharmacy";

type HeroSectionProps = {
  pharmacy: Pharmacy;
  totalPublishedRecords: number;
};

export function HeroSection({ pharmacy, totalPublishedRecords }: HeroSectionProps) {
  return (
    <section id="overview" className="pt-2 pb-6 md:pt-3 md:pb-8">
      <div className="page-container">
        <div className="relative overflow-hidden rounded-[24px] md:rounded-[32px] bg-primary-dark text-white shadow-hero">
          {/* Subtle atmospheric emerald texture */}
          <div
            className="pointer-events-none absolute inset-0 emerald-grid-accent opacity-60"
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

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 px-5 py-8 sm:px-8 sm:py-10 md:px-11 md:py-12 lg:px-14 lg:py-14">
            {/* Left copy */}
            <div className="lg:col-span-6 xl:col-span-6 min-w-0 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-3.5 py-1.5 mb-5 backdrop-blur-sm">
                <span
                  className="h-2 w-2 rounded-full bg-accent shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-mint">
                  Public Pharmacy Profile
                </span>
              </div>

              <h1 className="hero-title font-extrabold text-white text-balance">
                Your Pharmacy Information,{" "}
                <span className="text-mint/95">Clearly Accessible.</span>
              </h1>

              <p className="mt-4 md:mt-5 max-w-xl text-[14.5px] sm:text-[15.5px] md:text-[16.5px] leading-relaxed text-mint/90">
                Access pharmacy licence information, registered pharmacist details and published
                medicine stock information in one place.
              </p>

              <div className="mt-7 flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-3">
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

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-mint/85">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span className="wrap-anywhere">{pharmacy.name}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>Updated {pharmacy.stockMeta.lastPublishedDisplayDate}</span>
                </span>
              </div>
            </div>

            {/* Right visual card inspired by reference framed hero visual */}
            <div className="lg:col-span-6 xl:col-span-6 min-w-0 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[540px] lg:max-w-none">
                <div className="relative overflow-hidden rounded-[22px] md:rounded-[26px] bg-mint-surface border border-white/25 shadow-[0_24px_50px_-16px_rgba(4,40,31,0.45)] aspect-[4/3]">
                  <Image
                    src="/images/pharmacy-hero.jpg"
                    alt="Modern pharmacy information illustration showing medicine bottle, tablet checklist, capsules, and medical cross shield"
                    fill
                    priority
                    sizes="(max-width: 767px) 92vw, (max-width: 1023px) 540px, 560px"
                    className="object-cover"
                  />

                  {/* Subtle top-left floating pill (tablet & desktop) */}
                  <div className="hidden md:flex animate-float-a absolute top-4 left-4 items-center gap-2.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-border px-3.5 py-2.5 shadow-float">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
                      <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-ink leading-tight">
                        Licence Information
                      </p>
                      <p className="text-[10px] font-medium text-muted leading-tight mt-0.5 truncate max-w-[140px]">
                        {pharmacy.licences.length}{" "}
                        {pharmacy.licences.length === 1 ? "published record" : "published records"}
                      </p>
                    </div>
                  </div>

                  {/* Bottom-right floating summary card echoing reference's white corner card */}
                  <div className="hidden md:flex animate-float-b absolute bottom-4 right-4 flex-col gap-2 rounded-2xl bg-white/96 backdrop-blur-sm border border-border p-3.5 shadow-float min-w-[205px]">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                        <UserRound className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-bold text-ink leading-tight">
                          Registered Pharmacist
                        </p>
                        <p className="text-[10px] text-muted leading-tight mt-0.5">
                          Profile published
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-primary-dark">
                        <Clock3 className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        Stock Update
                      </span>
                      <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-primary-dark">
                        {totalPublishedRecords} items
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mobile & large-mobile compact info row below visual (zero overlap) */}
                <div className="mt-3 grid grid-cols-3 gap-2 md:hidden">
                  <div className="rounded-2xl bg-white/12 border border-white/20 px-2.5 py-2.5 text-center backdrop-blur-sm">
                    <FileCheck2 className="h-4 w-4 text-accent mx-auto mb-1" aria-hidden="true" />
                    <p className="text-[10.5px] font-semibold text-white leading-tight">
                      Licence Info
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/12 border border-white/20 px-2.5 py-2.5 text-center backdrop-blur-sm">
                    <UserRound className="h-4 w-4 text-accent mx-auto mb-1" aria-hidden="true" />
                    <p className="text-[10.5px] font-semibold text-white leading-tight">
                      Pharmacist
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/12 border border-white/20 px-2.5 py-2.5 text-center backdrop-blur-sm">
                    <Clock3 className="h-4 w-4 text-accent mx-auto mb-1" aria-hidden="true" />
                    <p className="text-[10.5px] font-semibold text-white leading-tight">
                      Stock Update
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
