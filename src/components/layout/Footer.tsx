import Image from "next/image";
import Link from "next/link";
import { Clock3, Mail, Phone } from "lucide-react";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { NavItem } from "@/lib/navigation";
import type { Pharmacy } from "@/types/pharmacy";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";

type FooterProps = {
  pharmacy: Pharmacy;
  navItems: NavItem[];
  homeHref?: string;
};

export function Footer({ pharmacy, navItems, homeHref = "#overview" }: FooterProps) {
  const year = new Date().getFullYear();
  const pharmacistList =
    pharmacy.pharmacists && pharmacy.pharmacists.length > 0
      ? pharmacy.pharmacists
      : [pharmacy.pharmacist];
  const footerPhones = Array.from(
    new Set(
      [
        ...pharmacistList.map((p) => p.phone?.trim() ?? ""),
        pharmacy.contact.phone.trim(),
      ].filter((num) => num.length > 0)
    )
  );
  const footerEmails = Array.from(
    new Set(
      [
        ...pharmacistList.map((p) => p.email?.trim() ?? ""),
        pharmacy.contact.email?.trim() ?? "",
      ].filter((addr) => addr.length > 0)
    )
  );

  return (
    <footer className="w-full bg-surface border-t border-border pt-10 pb-7 md:pt-12 md:pb-8">
      <div className="page-container">
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 pb-8 border-b border-border">
          {/* Pharmacy identity */}
          <div className="sm:col-span-2 lg:col-span-5 min-w-0">
            <Link href={homeHref} className="inline-flex items-center gap-3 max-w-full">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl">
                <ImageWithFallback
                  src={pharmacy.logoUrl}
                  alt={`${pharmacy.name} logo`}
                  width={40}
                  height={40}
                  loading="lazy"
                  className="h-full w-full object-cover"
                  fallback={
                    <Image
                      src="/images/pharmacomply-logo.png"
                      alt="PharmaComply logo"
                      width={40}
                      height={40}
                      className="h-full w-full object-contain"
                    />
                  }
                />
              </span>
              <span className="text-[15.5px] font-bold text-ink leading-tight wrap-anywhere">
                {pharmacy.name}
              </span>
            </Link>

            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted">
              This page provides publicly available pharmacy profile details, registered
              pharmacist information and published medicine stock updates.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3 min-w-0">
            <h3 className="text-[13px] font-bold text-ink mb-3">Navigation</h3>
            <ul className="flex flex-col gap-2">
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

          {/* Compact Contact */}
          <div className="lg:col-span-4 min-w-0">
            <h3 className="text-[13px] font-bold text-ink mb-3">Contact</h3>
            <ul className="flex flex-col gap-2.5 text-[13.5px] text-muted">
              {footerPhones.length > 0 ? (
                <li className="flex items-start gap-2.5 min-w-0">
                  <Phone
                    className="h-4 w-4 shrink-0 text-primary mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="wrap-anywhere">
                    {footerPhones.map((num, index) => (
                      <span key={num}>
                        {index > 0 ? ", " : null}
                        <a
                          href={formatTelHref(num)}
                          className="font-medium text-ink hover:text-primary transition-colors"
                        >
                          {num}
                        </a>
                      </span>
                    ))}
                  </span>
                </li>
              ) : null}
              {footerEmails.length > 0 ? (
                <li className="flex items-start gap-2.5 min-w-0">
                  <Mail
                    className="h-4 w-4 shrink-0 text-primary mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="wrap-anywhere">
                    {footerEmails.map((addr, index) => (
                      <span key={addr}>
                        {index > 0 ? ", " : null}
                        <a
                          href={`mailto:${addr}`}
                          className="hover:text-primary transition-colors"
                        >
                          {addr}
                        </a>
                      </span>
                    ))}
                  </span>
                </li>
              ) : null}
              <li className="flex items-start gap-2.5 min-w-0">
                <Clock3 className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                <span className="wrap-anywhere">{pharmacy.contact.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-5 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between text-[12px] text-muted">
          <p className="max-w-2xl leading-relaxed">
            Public information disclaimer: Details on this website are published by the pharmacy
            for reference only and do not constitute medical advice or online medicine sales.
            {pharmacy.isDemoData ? " Currently showing demo data." : ""}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
            <span>© {year} {pharmacy.shortName ?? pharmacy.name}</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              Powered by
              <Image
                src="/images/pharmacomply-logo.png"
                alt=""
                width={18}
                height={18}
                className="h-[18px] w-[18px] shrink-0 object-contain"
                aria-hidden="true"
              />
              <span className="font-bold text-primary">PharmaComply</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
