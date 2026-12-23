import Image from "next/image";
import { Award, Building2, FileBadge2, UserRound } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import type { PharmacistInfo } from "@/types/pharmacy";

type PharmacistProfileProps = {
  pharmacist: PharmacistInfo;
  pharmacyName: string;
};

export function PharmacistProfile({ pharmacist, pharmacyName }: PharmacistProfileProps) {
  return (
    <section id="pharmacist" className="pb-10 md:pb-14 bg-white scroll-mt-20">
      <div className="page-container">
        <SectionHeading
          title="Registered Pharmacist"
          description="Published credentials of the registered pharmacist associated with this pharmacy."
          action={
            pharmacist.isDemoData ? <Badge tone="amber">Demo data</Badge> : null
          }
          className="mb-6 md:mb-7"
        />

        <div className="overflow-hidden rounded-[26px] border border-primary/15 bg-mint-surface shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-5 md:gap-7 p-5 sm:p-7">
            {/* Avatar / Photograph */}
            <div className="md:col-span-3 flex flex-col items-center">
              <div className="relative h-32 w-32 sm:h-36 sm:w-36 md:h-40 md:w-40 overflow-hidden rounded-[22px] border-4 border-white bg-gradient-to-br from-primary/10 via-mint to-primary/15 shadow-[0_12px_26px_-14px_rgba(7,91,70,0.28)] flex items-center justify-center">
                {pharmacist.photoUrl ? (
                  <Image
                    src={pharmacist.photoUrl}
                    alt={`Photograph of ${pharmacist.fullName}`}
                    fill
                    sizes="(max-width: 767px) 144px, 160px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center px-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-sm mb-2">
                      <UserRound className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-semibold text-primary-dark/85 leading-tight">
                      Photo not provided
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="md:col-span-9 min-w-0">
              <div className="text-center md:text-left">
                <h3 className="text-[20px] sm:text-[23px] font-bold text-ink leading-tight wrap-anywhere">
                  {pharmacist.fullName}
                </h3>
                <p className="mt-1 text-[13.5px] text-muted wrap-anywhere">
                  Registered pharmacist at{" "}
                  <span className="font-semibold text-ink/90">{pharmacyName}</span>
                </p>
              </div>

              <dl
                className={`mt-5 grid grid-cols-1 gap-3 ${
                  pharmacist.qualification
                    ? "sm:grid-cols-2 lg:grid-cols-3"
                    : "sm:grid-cols-2"
                }`}
              >
                <div className="rounded-2xl bg-white border border-border p-3.5 min-w-0">
                  <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
                    <FileBadge2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>Registration number</span>
                  </dt>
                  <dd className="mt-1 text-[14.5px] font-bold text-ink wrap-anywhere">
                    {pharmacist.registrationNumber}
                  </dd>
                </div>

                <div className="rounded-2xl bg-white border border-border p-3.5 min-w-0">
                  <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>State pharmacy council</span>
                  </dt>
                  <dd className="mt-1 text-[14px] font-semibold text-ink wrap-anywhere leading-snug">
                    {pharmacist.council}
                  </dd>
                </div>

                {pharmacist.qualification ? (
                  <div className="rounded-2xl bg-white border border-border p-3.5 min-w-0 sm:col-span-2 lg:col-span-1">
                    <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
                      <Award className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>Qualification</span>
                    </dt>
                    <dd className="mt-1 text-[14px] font-semibold text-ink wrap-anywhere">
                      {pharmacist.qualification}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
