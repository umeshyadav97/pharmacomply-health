import Link from "next/link";
import { Building2, ClipboardList, FileCheck2, UserRound } from "lucide-react";
import { getPharmacyStockHref } from "@/lib/navigation";
import type { Pharmacy } from "@/types/pharmacy";

type PharmacyHighlightsProps = {
  pharmacy: Pharmacy;
  totalPublishedRecords: number;
  isSubdomainMode?: boolean;
};

export function PharmacyHighlights({
  pharmacy,
  totalPublishedRecords,
  isSubdomainMode = false,
}: PharmacyHighlightsProps) {
  const stockHref = getPharmacyStockHref(pharmacy.slug, isSubdomainMode);
  const licenceCount = pharmacy.licences.length;
  const pharmacistCount =
    pharmacy.pharmacists !== undefined
      ? pharmacy.pharmacists.length
      : pharmacy.pharmacist
        ? 1
        : 0;

  const highlights = [
    {
      href: "#details",
      icon: Building2,
      title: "Pharmacy Details",
      description: "Premises & hours",
    },
    {
      href: "#licences",
      icon: FileCheck2,
      title: "Drug Licences",
      description: `${licenceCount} ${licenceCount === 1 ? "record" : "records"}`,
    },
    {
      href: "#pharmacist",
      icon: UserRound,
      title: pharmacistCount === 1 ? "Pharmacist" : "Pharmacists",
      description: `${pharmacistCount} registered`,
    },
    {
      href: stockHref,
      icon: ClipboardList,
      title: "Medicine Stock",
      description: `${totalPublishedRecords} published`,
    },
  ];

  return (
    <section
      aria-label="Quick information shortcuts"
      className="py-4 md:py-5 border-b border-border bg-white"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-white px-3.5 py-3 transition-all duration-200 hover:bg-mint-surface hover:border-primary/30 hover:shadow-card min-w-0 min-h-[56px]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary transition-all duration-200 group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-[13.5px] font-bold text-ink leading-snug truncate">
                    {item.title}
                  </h2>
                  <p className="text-[12px] text-muted leading-snug tabular-nums truncate">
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
