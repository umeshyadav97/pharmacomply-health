import { AlertTriangle, Info } from "lucide-react";
import type { HospitalDisclosureCompleteness } from "@/lib/pharmacy-resolver";

type HospitalPriceDisclosureProps = {
  isEnabled: boolean;
  pharmacyNote?: string;
  completeness?: HospitalDisclosureCompleteness | null;
};

export function HospitalPriceDisclosure({
  isEnabled,
  pharmacyNote,
  completeness,
}: HospitalPriceDisclosureProps) {
  if (!isEnabled) return null;

  const missingSummary: string[] = [];
  const hasIncomplete = Boolean(completeness && completeness.incompleteRecords > 0);

  if (completeness && hasIncomplete) {
    if (completeness.missingManufacturer > 0) {
      missingSummary.push(`Manufacturer (${completeness.missingManufacturer})`);
    }
    if (completeness.missingBrandName > 0) {
      missingSummary.push(`Brand (${completeness.missingBrandName})`);
    }
    if (completeness.missingGenericName > 0) {
      missingSummary.push(`Generic (${completeness.missingGenericName})`);
    }
    if (completeness.missingPtr > 0) {
      missingSummary.push(`PTR (${completeness.missingPtr})`);
    }
    if (completeness.missingPtc > 0) {
      missingSummary.push(`PTC (${completeness.missingPtc})`);
    }
  }

  return (
    <div className="hidden sm:flex flex-col gap-2">
      <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-mint-surface px-4 py-3 text-[12.5px] text-primary-dark">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
        <p className="min-w-0 leading-relaxed text-ink/85">
          <strong className="font-bold text-primary-dark">
            Hospital / In-Patient Disclosure:
          </strong>{" "}
          {pharmacyNote ??
            "Shows Manufacturer, Brand, Generic, PTR (purchase price), and PTC (patient selling price) wherever saved. Missing prices are never shown as zero."}
        </p>
      </div>

      {hasIncomplete && completeness ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[var(--status-limited-border)] bg-[var(--status-limited-bg)] px-4 py-2.5 text-[12.5px] text-[var(--status-limited-text)]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="min-w-0 leading-relaxed">
            <strong className="font-bold">
              {completeness.incompleteRecords} of {completeness.totalRecords} records
              incomplete
            </strong>{" "}
            — missing {missingSummary.join(", ")}. Unentered prices appear as &ldquo;Not
            provided&rdquo;.
          </p>
        </div>
      ) : null}
    </div>
  );
}
