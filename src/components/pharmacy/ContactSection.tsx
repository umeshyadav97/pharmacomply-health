import { Clock3, ExternalLink, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { Pharmacy } from "@/types/pharmacy";

type ContactSectionProps = {
  pharmacy: Pharmacy;
};

export function ContactSection({ pharmacy }: ContactSectionProps) {
  const pharmacistList =
    pharmacy.pharmacists && pharmacy.pharmacists.length > 0
      ? pharmacy.pharmacists
      : [pharmacy.pharmacist];
  const contactPharmacist = pharmacistList.find((p) =>
    Boolean(p.phone?.trim())
  );
  const pharmacistPhone = contactPharmacist?.phone?.trim() ?? "";
  const hasPharmacistPhone = pharmacistPhone.length > 0;
  const emailPharmacist = pharmacistList.find((p) =>
    Boolean(p.email?.trim())
  );
  const pharmacistEmail = emailPharmacist?.email?.trim() ?? "";
  const hasPharmacistEmail = pharmacistEmail.length > 0;
  const hasActions = hasPharmacistPhone || Boolean(pharmacy.contact.mapUrl);

  return (
    <section id="contact" className="pb-10 md:pb-14 bg-white scroll-mt-20">
      <div className="page-container">
        <div className="relative overflow-hidden rounded-[24px] md:rounded-[30px] bg-primary-dark text-white shadow-hero">
          <div
            className="pointer-events-none absolute inset-0 emerald-grid-accent opacity-45"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-secondary/30 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-5 sm:p-8 lg:p-10">
            {/* Heading & CTA */}
            <div className="lg:col-span-7 min-w-0">
              <h2 className="section-title font-bold text-white">
                Contact the Pharmacy
              </h2>

              <p className="mt-2.5 max-w-xl text-[14.5px] sm:text-[15px] leading-relaxed text-mint/90">
                {pharmacy.contact.emergencyNote ??
                  (hasPharmacistPhone
                    ? "Call the pharmacist to confirm current medicine availability or opening hours."
                    : "Visit the pharmacy during opening hours to confirm current medicine availability.")}
              </p>

              {hasActions ? (
                <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  {hasPharmacistPhone ? (
                    <ButtonLink
                      href={formatTelHref(pharmacistPhone)}
                      variant="light"
                      size="lg"
                      fullWidthOnMobile
                      className="font-bold"
                    >
                      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Call Pharmacy</span>
                    </ButtonLink>
                  ) : null}

                  {pharmacy.contact.mapUrl ? (
                    <ButtonLink
                      href={pharmacy.contact.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline-light"
                      size="lg"
                      fullWidthOnMobile
                    >
                      <Navigation
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Get Directions</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 opacity-80"
                        aria-hidden="true"
                      />
                    </ButtonLink>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Structured contact card */}
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm p-4 sm:p-5 flex flex-col gap-3.5">
                {hasPharmacistPhone ? (
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-mint/75">
                        Pharmacist phone
                      </p>
                      <a
                        href={formatTelHref(pharmacistPhone)}
                        className="mt-0.5 block text-[15px] font-bold text-white hover:text-accent transition-colors wrap-anywhere"
                      >
                        {pharmacistPhone}
                      </a>
                    </div>
                  </div>
                ) : null}

                {hasPharmacistEmail ? (
                  <div
                    className={`flex items-start gap-3 min-w-0 ${
                      hasPharmacistPhone ? "pt-3 border-t border-white/15" : ""
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-mint/75">
                        Pharmacist email
                      </p>
                      <a
                        href={`mailto:${pharmacistEmail}`}
                        className="mt-0.5 block text-[13.5px] font-semibold text-white hover:text-accent transition-colors wrap-anywhere"
                      >
                        {pharmacistEmail}
                      </a>
                    </div>
                  </div>
                ) : null}

                <div
                  className={`flex items-start gap-3 min-w-0 ${
                    hasPharmacistPhone || hasPharmacistEmail
                      ? "pt-3 border-t border-white/15"
                      : ""
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-mint/75">
                      Address
                    </p>
                    <p className="mt-0.5 text-[13.5px] text-white leading-relaxed wrap-anywhere">
                      {pharmacy.contact.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 min-w-0 pt-3 border-t border-white/15">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                    <Clock3 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-mint/75">
                      Opening hours
                    </p>
                    <p className="mt-0.5 text-[13.5px] text-white wrap-anywhere">
                      {pharmacy.contact.hours}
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
