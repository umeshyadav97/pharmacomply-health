import { Clock3, ExternalLink, MapPin, Navigation, Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { Pharmacy } from "@/types/pharmacy";

type ContactSectionProps = {
  pharmacy: Pharmacy;
};

export function ContactSection({ pharmacy }: ContactSectionProps) {
  return (
    <section id="contact" className="pb-[var(--section-space)] bg-white">
      <div className="page-container">
        <div className="relative overflow-hidden rounded-[26px] md:rounded-[32px] bg-primary-dark text-white shadow-hero">
          <div
            className="pointer-events-none absolute inset-0 emerald-grid-accent opacity-55"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-secondary/30 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-9 md:p-11 lg:p-12">
            {/* Left heading & CTAs */}
            <div className="lg:col-span-7 min-w-0">
              <p className="inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-accent mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                <span>Direct Contact</span>
              </p>

              <h2 className="section-title font-bold text-white">
                Contact {pharmacy.name}
              </h2>

              <p className="mt-3 max-w-xl text-[14.5px] sm:text-[15.5px] leading-relaxed text-mint/90">
                {pharmacy.contact.emergencyNote ??
                  "For current availability or pharmacy-related enquiries, please reach out directly."}
              </p>

              <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <ButtonLink
                  href={formatTelHref(pharmacy.contact.phone)}
                  variant="light"
                  size="lg"
                  fullWidthOnMobile
                  className="font-bold"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call Pharmacy</span>
                </ButtonLink>

                {pharmacy.contact.mapUrl ? (
                  <ButtonLink
                    href={pharmacy.contact.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline-light"
                    size="lg"
                    fullWidthOnMobile
                  >
                    <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                  </ButtonLink>
                ) : null}
              </div>
            </div>

            {/* Right structured contact card */}
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-mint/75">
                      Address
                    </p>
                    <p className="mt-0.5 text-[14px] text-white leading-relaxed wrap-anywhere">
                      {pharmacy.contact.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 min-w-0 pt-3 border-t border-white/15">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-mint/75">
                      Phone Number
                    </p>
                    <a
                      href={formatTelHref(pharmacy.contact.phone)}
                      className="mt-0.5 block text-[15px] font-bold text-white hover:text-accent transition-colors wrap-anywhere"
                    >
                      {pharmacy.contact.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 min-w-0 pt-3 border-t border-white/15">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-accent">
                    <Clock3 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-mint/75">
                      Opening Hours
                    </p>
                    <p className="mt-0.5 text-[14px] text-white wrap-anywhere">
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
