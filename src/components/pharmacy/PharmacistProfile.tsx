import { UserRound } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { PharmacistInfo } from "@/types/pharmacy";

type PharmacistProfileProps = {
  pharmacist?: PharmacistInfo;
  pharmacists?: PharmacistInfo[];
  pharmacyName: string;
};

function PharmacistCard({
  pharmacist,
  pharmacyName,
}: {
  pharmacist: PharmacistInfo;
  pharmacyName: string;
}) {
  const hasCouncil = pharmacist.council.trim().length > 0;
  const hasQualification = Boolean(pharmacist.qualification?.trim());
  const hasPhone = Boolean(pharmacist.phone?.trim());
  const hasEmail = Boolean(pharmacist.email?.trim());

  return (
    <article className="h-full min-w-0 rounded-2xl border border-border bg-surface/70 p-4 sm:p-5 shadow-[0_1px_3px_rgba(24,53,44,0.05)] flex flex-col gap-3.5">
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="relative h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-xl border border-border bg-mint-surface flex items-center justify-center">
          <ImageWithFallback
            src={pharmacist.photoUrl}
            alt={`Photograph of ${pharmacist.fullName}`}
            width={72}
            height={72}
            loading="lazy"
            className="h-full w-full object-cover"
            fallback={
              <UserRound
                className="h-6 w-6 text-primary/75"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            }
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[20px] sm:text-[21px] font-semibold text-ink leading-snug wrap-anywhere">
              {pharmacist.fullName}
            </h3>
            {pharmacist.isPrimary ? (
              <Badge tone="brand" className="text-[11px] px-2 py-0.5">
                Primary Pharmacist
              </Badge>
            ) : null}
            {pharmacist.isDemoData ? (
              <Badge tone="amber" className="text-[11px] px-2 py-0.5">
                Demo
              </Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-[13px] text-muted wrap-anywhere">
            {pharmacyName}
          </p>
        </div>
      </div>

      <dl className="pt-3 border-t border-border grid grid-cols-2 gap-x-4 sm:gap-x-5 gap-y-2.5 sm:gap-y-2 text-[12.5px] sm:text-[13px]">
        <div className="min-w-0">
          <dt className="text-[11px] sm:text-[11.5px] font-medium text-muted">
            Registration number
          </dt>
          <dd className="mt-0.5 font-semibold text-ink wrap-anywhere">
            {pharmacist.registrationNumber}
          </dd>
        </div>

        {hasQualification ? (
          <div className="min-w-0">
            <dt className="text-[11px] sm:text-[11.5px] font-medium text-muted">
              Qualification
            </dt>
            <dd className="mt-0.5 text-ink wrap-anywhere">
              {pharmacist.qualification}
            </dd>
          </div>
        ) : null}

        {hasCouncil ? (
          <div className="col-span-2 min-w-0">
            <dt className="text-[11px] sm:text-[11.5px] font-medium text-muted">
              State pharmacy council
            </dt>
            <dd className="mt-0.5 text-ink/90 wrap-anywhere leading-snug">
              {pharmacist.council}
            </dd>
          </div>
        ) : null}

        {hasPhone ? (
          <div className="min-w-0">
            <dt className="text-[11px] sm:text-[11.5px] font-medium text-muted">
              Phone
            </dt>
            <dd className="mt-0.5 font-medium text-ink wrap-anywhere">
              <a
                href={formatTelHref(pharmacist.phone!)}
                className="hover:text-primary transition-colors"
              >
                {pharmacist.phone}
              </a>
            </dd>
          </div>
        ) : null}

        {hasEmail ? (
          <div className="min-w-0">
            <dt className="text-[11px] sm:text-[11.5px] font-medium text-muted">
              Email
            </dt>
            <dd className="mt-0.5 text-ink wrap-anywhere">
              <a
                href={`mailto:${pharmacist.email}`}
                className="hover:text-primary transition-colors"
              >
                {pharmacist.email}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>
    </article>
  );
}

export function PharmacistProfile({
  pharmacist,
  pharmacists,
  pharmacyName,
}: PharmacistProfileProps) {
  const pharmacistList =
    pharmacists !== undefined ? pharmacists : pharmacist ? [pharmacist] : [];
  const count = pharmacistList.length;
  const isMultiple = count > 1;
  const hasDemoRecord = pharmacistList.some((item) => item.isDemoData);

  return (
    <section
      id="pharmacist"
      className="py-10 md:py-12 bg-white border-b border-border scroll-mt-20"
    >
      <div className="page-container">
        <SectionHeading
          title={isMultiple ? "Registered Pharmacists" : "Registered Pharmacist"}
          description={
            isMultiple
              ? "Published credentials of all registered pharmacists associated with this pharmacy."
              : "Published credentials of the registered pharmacist associated with this pharmacy."
          }
          action={
            hasDemoRecord ? (
              <Badge tone="amber">Demo data</Badge>
            ) : isMultiple ? (
              <span className="text-[12.5px] font-medium text-muted tabular-nums">
                {count} pharmacists listed
              </span>
            ) : null
          }
          className="mb-6 md:mb-7"
        />

        {count === 0 ? (
          <p className="border-t border-border pt-4 text-[14px] text-muted">
            Registered pharmacist details have not been published yet. Please contact the
            pharmacy directly.
          </p>
        ) : (
          <div
            className={`grid grid-cols-1 gap-4 ${
              isMultiple ? "md:grid-cols-2" : ""
            }`}
          >
            {pharmacistList.map((entry, index) => (
              <PharmacistCard
                key={
                  entry.id ??
                  `${entry.registrationNumber}-${entry.fullName}-${index}`
                }
                pharmacist={entry}
                pharmacyName={pharmacyName}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
