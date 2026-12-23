import {
  Building2,
  CalendarDays,
  ChevronRight,
  Clock3,
  FileCheck2,
  MapPin,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InfoCard } from "@/components/ui/InfoCard";
import { Badge } from "@/components/ui/Badge";
import type { Pharmacy } from "@/types/pharmacy";

type PharmacyDetailsProps = {
  pharmacy: Pharmacy;
};

export function PharmacyDetails({ pharmacy }: PharmacyDetailsProps) {
  return (
    <section id="details" className="section-py bg-white">
      <div className="page-container">
        <SectionHeading
          eyebrow="Pharmacy Details"
          title="Know Your Pharmacy"
          description="Published premises, ownership and drug licence records for transparent public access."
          action={
            pharmacy.isDemoData ? (
              <Badge tone="amber">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Sample demo records
              </Badge>
            ) : null
          }
        />

        {/* Top row: Primary pharmacy profile & Licence holder */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <InfoCard
            variant="mint"
            icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
            label="Pharmacy Name & Premises"
            title={pharmacy.name}
            className="md:col-span-2 lg:col-span-2"
          >
            <div className="flex flex-col gap-3 mt-1">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="h-4 w-4 shrink-0 text-primary mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Licensed Premises Address
                  </p>
                  <p className="mt-0.5 text-[14.5px] font-medium text-ink leading-relaxed wrap-anywhere">
                    {pharmacy.contact.address}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-primary/15">
                <span className="inline-flex items-center gap-2 text-[13px] text-ink/85">
                  <Clock3 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{pharmacy.contact.hours}</span>
                </span>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:text-primary-dark transition-colors"
                >
                  <span>Contact & Directions</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </InfoCard>

          <InfoCard
            variant="default"
            icon={<UserCheck className="h-5 w-5" aria-hidden="true" />}
            label="Licence Holder"
            title={pharmacy.licenceHolderName}
          >
            <p className="text-[13.5px] leading-relaxed text-muted">
              Listed holder associated with the pharmacy&apos;s published drug licence record
              {pharmacy.licences.length > 1 ? "s" : ""}.
            </p>
            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-muted">Published licences</span>
              <Badge tone="mint">
                {pharmacy.licences.length}{" "}
                {pharmacy.licences.length === 1 ? "licence" : "licences"}
              </Badge>
            </div>
          </InfoCard>
        </div>

        {/* Drug Licence Cards */}
        <div className="mt-4 sm:mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {pharmacy.licences.map((licence) => (
            <article
              key={`${licence.number}-${licence.type}`}
              className="group min-w-0 rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-card transition-all duration-200 hover:bg-white hover:border-primary/30 hover:shadow-card-hover"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint text-primary">
                    <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                      Drug Licence Number
                    </p>
                    <h3 className="text-[16px] sm:text-[17px] font-bold text-ink wrap-anywhere mt-0.5">
                      {licence.number}
                    </h3>
                  </div>
                </div>
                {licence.isDemoData ? (
                  <Badge tone="amber">Demo</Badge>
                ) : (
                  <Badge tone="mint">Published</Badge>
                )}
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 pt-4 border-t border-border text-[13px]">
                <div className="min-w-0">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
                    Licence Category
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink wrap-anywhere">{licence.type}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
                    Licence Holder
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink wrap-anywhere">
                    {licence.holderName}
                  </dd>
                </div>
                <div className="sm:col-span-2 min-w-0">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
                    Licensed Premises
                  </dt>
                  <dd className="mt-0.5 text-ink/85 wrap-anywhere leading-relaxed">
                    {licence.premisesAddress}
                  </dd>
                </div>
                {licence.authority ? (
                  <div className="min-w-0">
                    <dt className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
                      Licensing Authority
                    </dt>
                    <dd className="mt-0.5 text-ink/85 wrap-anywhere">{licence.authority}</dd>
                  </div>
                ) : null}
                {licence.validUntil ? (
                  <div className="min-w-0">
                    <dt className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
                      Validity Record
                    </dt>
                    <dd className="mt-0.5 inline-flex items-center gap-1.5 text-ink/85">
                      <CalendarDays className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>{licence.validUntil}</span>
                    </dd>
                  </div>
                ) : null}
              </dl>
            </article>
          ))}
        </div>

        <p className="mt-5 text-[12.5px] leading-relaxed text-muted">
          Note: Information shown here is published for public reference as a product baseline.
          Always confirm official credentials directly with the pharmacy or relevant authority.
        </p>
      </div>
    </section>
  );
}
