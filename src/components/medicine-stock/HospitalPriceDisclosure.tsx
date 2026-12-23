import { Info } from "lucide-react";

type HospitalPriceDisclosureProps = {
  isEnabled: boolean;
  pharmacyNote?: string;
};

export function HospitalPriceDisclosure({
  isEnabled,
  pharmacyNote,
}: HospitalPriceDisclosureProps) {
  if (!isEnabled) return null;

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-mint-surface px-4 py-3.5 sm:px-5 text-[13px] text-primary-dark">
      <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-bold">Hospital / In-Patient Pharmacy Price Disclosure</p>
        <p className="mt-0.5 leading-relaxed text-ink/80">
          {pharmacyNote ??
            "Verified PTR (Price to Retailer) and PTC (Price to Consumer) columns are enabled for this qualifying hospital/in-patient pharmacy profile. Confirm final figures directly with the pharmacy."}
        </p>
      </div>
    </div>
  );
}
