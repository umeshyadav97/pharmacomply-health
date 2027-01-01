import { CalendarDays, ExternalLink, Navigation } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { PharmacyOverviewCard } from "@/components/pharmacy/PharmacyOverviewCard";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { Pharmacy } from "@/types/pharmacy";

type PharmacyDetailsProps = {
  pharmacy: Pharmacy;
};

export function PharmacyDetails({ pharmacy }: PharmacyDetailsProps) {
  const licenceCount = pharmacy.licences.length;

  return (
    <section id="details" className="py-10 md:py-12 bg-white border-b border-border scroll-mt-20">
      <div className="page-container">
        <SectionHeading
          title="Pharmacy Details"
          description="Premises information, operating hours, contact details, and published drug licences."
          action={pharmacy.isDemoData ? <Badge tone="amber">Demo data</Badge> : null}
          className="mb-6 md:mb-7"
        />

        {/* Grouped pharmacy information card — subtle border, clean surface, light elevation */}
        <PharmacyOverviewCard
          pharmacyName={pharmacy.name}
          storePhotoUrl={pharmacy.storePhotoUrl}
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 pb-4 border-b border-border">
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-muted">
                Pharmacy name
              </p>
              <h3 className="mt-1 text-[20px] sm:text-[22px] font-bold text-ink leading-snug wrap-anywhere">
                {pharmacy.name}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="#contact"
                className="text-[13.5px] font-semibold text-primary-dark hover:text-primary underline underline-offset-4 decoration-primary/30 transition-colors whitespace-nowrap"
              >
                Contact pharmacy
              </a>
              {pharmacy.contact.mapUrl ? (
                <a
                  href={pharmacy.contact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-primary-dark hover:text-primary underline underline-offset-4 decoration-primary/30 transition-colors whitespace-nowrap"
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Directions</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>

          <dl className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 text-[14px]">
            <div className="sm:col-span-2 min-w-0">
              <dt className="text-[12px] font-medium text-muted">
                Licensed premises address
              </dt>
              <dd className="mt-1 font-medium text-ink leading-relaxed wrap-anywhere">
                {pharmacy.contact.address || "Not provided"}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-[12px] font-medium text-muted">Licence holder</dt>
              <dd className="mt-1 font-medium text-ink wrap-anywhere">
                {pharmacy.licenceHolderName}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-[12px] font-medium text-muted">Opening hours</dt>
              <dd className="mt-1 text-ink wrap-anywhere">
                {pharmacy.contact.hours}
              </dd>
            </div>

            {pharmacy.contact.phone ? (
              <div className="min-w-0">
                <dt className="text-[12px] font-medium text-muted">Phone</dt>
                <dd className="mt-1 font-medium text-ink wrap-anywhere">
                  <a
                    href={formatTelHref(pharmacy.contact.phone)}
                    className="hover:text-primary transition-colors"
                  >
                    {pharmacy.contact.phone}
                  </a>
                </dd>
              </div>
            ) : null}

            {pharmacy.contact.alternatePhone ? (
              <div className="min-w-0">
                <dt className="text-[12px] font-medium text-muted">Alternate phone</dt>
                <dd className="mt-1 text-ink wrap-anywhere">
                  <a
                    href={formatTelHref(pharmacy.contact.alternatePhone)}
                    className="hover:text-primary transition-colors"
                  >
                    {pharmacy.contact.alternatePhone}
                  </a>
                </dd>
              </div>
            ) : null}

            {pharmacy.contact.email ? (
              <div className="sm:col-span-2 min-w-0">
                <dt className="text-[12px] font-medium text-muted">Email</dt>
                <dd className="mt-1 text-ink wrap-anywhere">
                  <a
                    href={`mailto:${pharmacy.contact.email}`}
                    className="hover:text-primary transition-colors"
                  >
                    {pharmacy.contact.email}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </PharmacyOverviewCard>

        {/* Compact Drug Licence Records — 2 columns desktop, 1 column mobile */}
        <div id="licences" className="mt-8 md:mt-10 scroll-mt-24">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h3 className="text-[18px] font-bold text-ink">Drug Licences</h3>
            <span className="text-[12.5px] font-medium text-muted tabular-nums">
              {licenceCount} {licenceCount === 1 ? "licence listed" : "licences listed"}
            </span>
          </div>

          {licenceCount === 0 ? (
            <p className="border-t border-border pt-4 text-[14px] text-muted">
              No drug licence records have been published yet.
            </p>
          ) : (
            <div
              className={`grid grid-cols-1 gap-4 ${
                licenceCount > 1 ? "md:grid-cols-2" : ""
              }`}
            >
              {pharmacy.licences.map((licence) => {
                const showDistinctHolder =
                  licence.holderName &&
                  licence.holderName.trim() !== pharmacy.licenceHolderName.trim();
                const validityText =
                  licence.validFrom && licence.validUntil
                    ? `${licence.validFrom} to ${licence.validUntil}`
                    : licence.validUntil
                      ? `Valid until ${licence.validUntil}`
                      : licence.validFrom
                        ? `Valid from ${licence.validFrom}`
                        : null;

                return (
                  <article
                    key={`${licence.number}-${licence.type}`}
                    className="h-full min-w-0 rounded-2xl border border-border bg-surface/70 p-4 sm:p-5 shadow-[0_1px_3px_rgba(24,53,44,0.05)]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-border">
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-medium text-muted">
                          Licence number
                        </p>
                        <h4 className="mt-0.5 text-[16px] font-bold text-ink wrap-anywhere">
                          {licence.number}
                        </h4>
                      </div>
                      {licence.isDemoData ? <Badge tone="amber">Demo</Badge> : null}
                    </div>

                    <dl className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 text-[13px]">
                      <div className="min-w-0">
                        <dt className="text-[11.5px] font-medium text-muted">Category</dt>
                        <dd className="mt-0.5 font-medium text-ink wrap-anywhere">
                          {licence.type}
                        </dd>
                      </div>

                      {licence.authority ? (
                        <div className="min-w-0">
                          <dt className="text-[11.5px] font-medium text-muted">
                            Authority
                          </dt>
                          <dd className="mt-0.5 text-ink wrap-anywhere">
                            {licence.authority}
                          </dd>
                        </div>
                      ) : null}

                      {showDistinctHolder ? (
                        <div className="sm:col-span-2 min-w-0">
                          <dt className="text-[11.5px] font-medium text-muted">
                            Licence holder
                          </dt>
                          <dd className="mt-0.5 font-medium text-ink wrap-anywhere">
                            {licence.holderName}
                          </dd>
                        </div>
                      ) : null}

                      {licence.premisesAddress ? (
                        <div className="sm:col-span-2 min-w-0">
                          <dt className="text-[11.5px] font-medium text-muted">
                            Premises address
                          </dt>
                          <dd className="mt-0.5 text-ink/90 leading-relaxed wrap-anywhere">
                            {licence.premisesAddress}
                          </dd>
                        </div>
                      ) : null}

                      {validityText ? (
                        <div className="sm:col-span-2 min-w-0">
                          <dt className="text-[11.5px] font-medium text-muted">
                            Validity
                          </dt>
                          <dd className="mt-0.5 inline-flex items-center gap-1.5 text-ink/90">
                            <CalendarDays
                              className="h-3.5 w-3.5 text-primary shrink-0"
                              aria-hidden="true"
                            />
                            <span>{validityText}</span>
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
