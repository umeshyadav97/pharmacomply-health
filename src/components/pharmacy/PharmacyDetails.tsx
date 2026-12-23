import {
  Building2,
  CalendarDays,
  ChevronRight,
  Clock3,
  ExternalLink,
  FileCheck2,
  MapPin,
  Navigation,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import type { Pharmacy } from "@/types/pharmacy";

type PharmacyDetailsProps = {
  pharmacy: Pharmacy;
};

export function PharmacyDetails({ pharmacy }: PharmacyDetailsProps) {
  const licenceCount = pharmacy.licences.length;

  return (
    <section id="details" className="py-10 md:py-14 bg-white">
      <div className="page-container">
        <SectionHeading
          title="Pharmacy Details"
          description="View pharmacy premises and published drug licence information."
          action={
            pharmacy.isDemoData ? (
              <Badge tone="amber">Demo data</Badge>
            ) : null
          }
          className="mb-6 md:mb-7"
        />

        {/* Pharmacy Information card */}
        <article className="rounded-3xl border border-primary/15 bg-mint-surface p-5 sm:p-6 shadow-card">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
            <div className="flex items-start gap-3.5 min-w-0 max-w-2xl">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-[18px] sm:text-[20px] font-bold text-ink leading-snug wrap-anywhere">
                  {pharmacy.name}
                </h3>

                <dl className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-[13.5px]">
                  <div className="sm:col-span-2 min-w-0">
                    <dt className="text-[11.5px] font-semibold text-muted flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>Licensed premises address</span>
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink leading-relaxed wrap-anywhere">
                      {pharmacy.contact.address}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[11.5px] font-semibold text-muted">
                      Licence holder
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink wrap-anywhere">
                      {pharmacy.licenceHolderName}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[11.5px] font-semibold text-muted flex items-center gap-1.5">
                      <Clock3 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>Opening hours</span>
                    </dt>
                    <dd className="mt-0.5 text-ink/90 wrap-anywhere">
                      {pharmacy.contact.hours}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Compact Contact & Directions links */}
            <div className="flex flex-wrap items-center gap-2.5 md:flex-col md:items-stretch shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-primary/15">
              <a
                href="#contact"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-white border border-border px-4 py-2 text-[13px] font-semibold text-primary-dark hover:border-primary/40 hover:bg-white/90 transition-colors whitespace-nowrap"
              >
                <span>Contact pharmacy</span>
                <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              {pharmacy.contact.mapUrl ? (
                <a
                  href={pharmacy.contact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-primary/20 bg-mint px-4 py-2 text-[13px] font-semibold text-primary-dark hover:bg-primary/15 transition-colors whitespace-nowrap"
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Directions</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </article>

        {/* Drug Licence Records */}
        <div id="licences" className="mt-7 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <h3 className="text-[16px] sm:text-[17px] font-bold text-ink">
              Drug Licence Records
            </h3>
            <span className="text-[12.5px] font-semibold text-muted tabular-nums">
              {licenceCount} {licenceCount === 1 ? "licence listed" : "licences listed"}
            </span>
          </div>

          <div
            className={`grid grid-cols-1 gap-4 ${
              licenceCount > 1 ? "md:grid-cols-2" : ""
            }`}
          >
            {pharmacy.licences.map((licence) => {
              const showDistinctHolder =
                licence.holderName &&
                licence.holderName.trim() !== pharmacy.licenceHolderName.trim();

              return (
                <article
                  key={`${licence.number}-${licence.type}`}
                  className="min-w-0 rounded-3xl border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:bg-white hover:border-primary/30 hover:shadow-card-hover"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint text-primary">
                        <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-medium text-muted">
                          Drug licence number
                        </p>
                        <h4 className="text-[15.5px] sm:text-[16.5px] font-bold text-ink wrap-anywhere mt-0.5">
                          {licence.number}
                        </h4>
                      </div>
                    </div>
                    {licence.isDemoData ? <Badge tone="amber">Demo</Badge> : null}
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 pt-3.5 border-t border-border text-[13px]">
                    <div className="min-w-0">
                      <dt className="text-[11.5px] font-medium text-muted">Licence category</dt>
                      <dd className="mt-0.5 font-medium text-ink wrap-anywhere">
                        {licence.type}
                      </dd>
                    </div>

                    {showDistinctHolder ? (
                      <div className="min-w-0">
                        <dt className="text-[11.5px] font-medium text-muted">Licence holder</dt>
                        <dd className="mt-0.5 font-medium text-ink wrap-anywhere">
                          {licence.holderName}
                        </dd>
                      </div>
                    ) : null}

                    {licence.authority ? (
                      <div className="min-w-0">
                        <dt className="text-[11.5px] font-medium text-muted">
                          Licensing authority
                        </dt>
                        <dd className="mt-0.5 text-ink/90 wrap-anywhere">
                          {licence.authority}
                        </dd>
                      </div>
                    ) : null}

                    <div className="sm:col-span-2 min-w-0">
                      <dt className="text-[11.5px] font-medium text-muted">
                        Licensed premises address
                      </dt>
                      <dd className="mt-0.5 text-ink/85 wrap-anywhere leading-relaxed">
                        {licence.premisesAddress}
                      </dd>
                    </div>

                    {licence.validUntil ? (
                      <div className="min-w-0">
                        <dt className="text-[11.5px] font-medium text-muted">Valid until</dt>
                        <dd className="mt-0.5 inline-flex items-center gap-1.5 text-ink/90">
                          <CalendarDays
                            className="h-3.5 w-3.5 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span>{licence.validUntil}</span>
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
