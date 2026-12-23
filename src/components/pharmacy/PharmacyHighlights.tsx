import Link from "next/link";
import { Building2, Clock3, FileCheck2, UserRound } from "lucide-react";
import type { Pharmacy } from "@/types/pharmacy";

type PharmacyHighlightsProps = {
  pharmacy: Pharmacy;
  totalPublishedRecords: number;
};

export function PharmacyHighlights({
  pharmacy,
  totalPublishedRecords,
}: PharmacyHighlightsProps) {
  const highlights = [
    {
      href: "#details",
      icon: Building2,
      title: "Pharmacy Information",
      description: `${pharmacy.contact.city}, ${pharmacy.contact.state} premises profile`,
    },
    {
      href: "#details",
      icon: FileCheck2,
      title: "Drug Licence Details",
      description: `${pharmacy.licences.length} ${
        pharmacy.licences.length === 1 ? "licence record" : "licence records"
      } listed`,
    },
    {
      href: "#pharmacist",
      icon: UserRound,
      title: "Registered Pharmacist",
      description: "Credentials and pharmacy council info",
    },
    {
      href: `/p/${pharmacy.slug}/medicine-stock`,
      icon: Clock3,
      title: "Medicine Stock",
      description: `${totalPublishedRecords} published records · Weekly update`,
    },
  ];

  return (
    <section
      aria-label="Quick information highlights"
      className="py-5 md:py-7 border-b border-border bg-white"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-start sm:items-center gap-3.5 rounded-2xl border border-border bg-white p-3.5 sm:p-4 transition-all duration-200 hover:bg-mint-surface hover:border-primary/30 hover:shadow-card min-w-0"
              >
                <span className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-mint text-primary transition-all duration-200 group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-[13.5px] sm:text-[14px] font-bold text-ink leading-snug">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-[12px] sm:text-[12.5px] text-muted leading-snug wrap-anywhere">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
