import Link from "next/link";
import { Clock3, Mail, MapPin, Phone, Pill, ShieldCheck } from "lucide-react";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { NavItem } from "@/lib/navigation";
import type { Pharmacy } from "@/types/pharmacy";

type FooterProps = {
  pharmacy: Pharmacy;
  navItems: NavItem[];
  homeHref?: string;
};

export function Footer({ pharmacy, navItems, homeHref = "#overview" }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-surface border-t border-border pt-12 pb-8 md:pt-14 md:pb-10">
      <div className="page-container">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 pb-10 border-b border-border">
          {/* Pharmacy identity */}
          <div className="sm:col-span-2 lg:col-span-5 min-w-0">
            <Link href={homeHref} className="inline-flex items-center gap-3 max-w-full">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary text-white">
                {pharmacy.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pharmacy.logoUrl}
                    alt={`${pharmacy.name} logo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Pill className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-[16px] font-bold text-ink leading-tight wrap-anywhere">
                  {pharmacy.name}
                </p>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted mt-0.5">
                  Public Pharmacy Information
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-muted">
              This page publishes pharmacy profile details, registered pharmacist information and
              weekly medicine stock updates for convenient public viewing.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-mint border border-primary/20 px-3 py-1.5 text-[12px] font-medium text-primary-dark">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>Information portal · Not an online store</span>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-3 min-w-0">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink mb-4">
              Navigation
            </h3>
            <ul className="flex flex-col gap-2.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex items-center text-[13.5px] transition-colors ${
                      item.isActive
                        ? "font-semibold text-primary-dark"
                        : "text-muted hover:text-primary-dark"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Address & Contact */}
          <div className="lg:col-span-4 min-w-0">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink mb-4">
              Pharmacy Contact
            </h3>
            <ul className="flex flex-col gap-3 text-[13.5px] text-muted">
              <li className="flex items-start gap-2.5 min-w-0">
                <MapPin className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                <span className="wrap-anywhere leading-relaxed">{pharmacy.contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <a
                  href={formatTelHref(pharmacy.contact.phone)}
                  className="font-medium text-ink hover:text-primary transition-colors wrap-anywhere"
                >
                  {pharmacy.contact.phone}
                </a>
              </li>
              {pharmacy.contact.email ? (
                <li className="flex items-center gap-2.5 min-w-0">
                  <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <a
                    href={`mailto:${pharmacy.contact.email}`}
                    className="hover:text-primary transition-colors wrap-anywhere"
                  >
                    {pharmacy.contact.email}
                  </a>
                </li>
              ) : null}
              <li className="flex items-start gap-2.5 min-w-0">
                <Clock3 className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                <span className="wrap-anywhere">{pharmacy.contact.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom disclaimer bar */}
        <div className="pt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between text-[12px] text-muted">
          <p className="max-w-2xl leading-relaxed">
            <strong className="font-semibold text-ink/85">Disclaimer:</strong> This website
            displays information published by the pharmacy for general public reference only. It
            does not offer medical advice or online medicine sales.
            {pharmacy.isDemoData
              ? " Currently showing sample demo data — replace before publishing."
              : ""}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
            <span>© {year} {pharmacy.shortName ?? pharmacy.name}</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              Powered by{" "}
              <span className="font-bold text-primary">PharmaComply</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
