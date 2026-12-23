import Image from "next/image";
import { Award, Building2, FileBadge2, Info, UserRound } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import type { PharmacistInfo } from "@/types/pharmacy";

type PharmacistProfileProps = {
  pharmacist: PharmacistInfo;
  pharmacyName: string;
};

export function PharmacistProfile({ pharmacist, pharmacyName }: PharmacistProfileProps) {
  return (
    <section id="pharmacist" className="pb-[var(--section-space)] bg-white">
      <div className="page-container">
        <SectionHeading
          eyebrow="Appointed Professional"
          title="Registered Pharmacist"
          description="Published details of the registered pharmacist associated with this pharmacy."
        />

        <div className="overflow-hidden rounded-[28px] border border-primary/15 bg-mint-surface shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 md:gap-8 p-6 sm:p-8 lg:p-10">
            {/* Avatar / Photograph */}
            <div className="md:col-span-4 lg:col-span-3 flex flex-col items-center">
              <div className="relative h-40 w-40 sm:h-44 sm:w-44 md:h-48 md:w-48 overflow-hidden rounded-[26px] border-4 border-white bg-gradient-to-br from-primary/10 via-mint to-primary/15 shadow-[0_14px_30px_-14px_rgba(7,91,70,0.3)] flex items-center justify-center">
                {pharmacist.photoUrl ? (
                  <Image
                    src={pharmacist.photoUrl}
                    alt={`Photograph of ${pharmacist.fullName}`}
                    fill
                    sizes="(max-width: 767px) 176px, 192px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center px-4">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-primary shadow-sm mb-2.5">
                      <UserRound className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary-dark/80">
                      Photo not added
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="md:col-span-8 lg:col-span-9 min-w-0">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                <Badge tone="mint">Registered Pharmacist Profile</Badge>
                {pharmacist.isDemoData ? <Badge tone="amber">Demo placeholder</Badge> : null}
              </div>

              <h3 className="text-center md:text-left text-[22px] sm:text-[26px] font-bold text-ink leading-tight wrap-anywhere">
                {pharmacist.fullName}
              </h3>

              <p className="mt-1.5 text-center md:text-left text-[14px] text-muted wrap-anywhere">
                Associated with <span className="font-semibold text-ink/90">{pharmacyName}</span>
              </p>

              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                <div className="rounded-2xl bg-white border border-border p-4 min-w-0">
                  <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                    <FileBadge2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>Registration Number</span>
                  </dt>
                  <dd className="mt-1.5 text-[15px] font-bold text-ink wrap-anywhere">
                    {pharmacist.registrationNumber}
                  </dd>
                </div>

                <div className="rounded-2xl bg-white border border-border p-4 min-w-0">
                  <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>Pharmacy Council</span>
                  </dt>
                  <dd className="mt-1.5 text-[14.5px] font-semibold text-ink wrap-anywhere leading-snug">
                    {pharmacist.council}
                  </dd>
                </div>

                <div className="rounded-2xl bg-white border border-border p-4 min-w-0 sm:col-span-2 lg:col-span-1">
                  <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                    <Award className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>Qualification</span>
                  </dt>
                  <dd className="mt-1.5 text-[14.5px] font-semibold text-ink wrap-anywhere">
                    {pharmacist.qualification ?? "Not published"}
                  </dd>
                </div>
              </dl>

              {pharmacist.availabilityNote ? (
                <div className="mt-4 flex items-start gap-2 rounded-2xl bg-white/75 border border-border px-4 py-3 text-[12.5px] text-muted">
                  <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                  <p className="leading-relaxed wrap-anywhere">{pharmacist.availabilityNote}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
