"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { StockAvailabilityBadge } from "@/components/medicine-stock/StockAvailabilityBadge";
import { formatOptionalPrice, formatStockDate } from "@/lib/pharmacy-resolver";
import type {
  StockSortDirection,
  StockSortField,
} from "@/components/medicine-stock/MedicineStockFilters";
import type { MedicineStock } from "@/types/pharmacy";

type MedicineStockTableProps = {
  records: MedicineStock[];
  showMrp: boolean;
  showHospitalPrices: boolean;
  showStockStatus: boolean;
  sortField: StockSortField;
  sortDirection: StockSortDirection;
  onToggleSort: (field: StockSortField) => void;
};

function SortIcon({
  active,
  direction,
}: {
  active: boolean;
  direction: StockSortDirection;
}) {
  if (!active) {
    return <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-muted/65" aria-hidden="true" />;
  }
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
  );
}

/** Collects non-empty optional secondary metadata lines for clean rendering (never shows null/blank). */
function getOptionalDetails(
  item: MedicineStock,
  showMrp: boolean,
  showHospitalPrices: boolean
): Array<{ label: string; value: string }> {
  const details: Array<{ label: string; value: string }> = [];

  if (item.brandName && item.brandName.trim() && item.brandName !== item.name) {
    details.push({ label: "Brand Name", value: item.brandName.trim() });
  }
  if (item.genericName && item.genericName.trim()) {
    details.push({ label: "Generic Name", value: item.genericName.trim() });
  }
  if (item.manufacturer && item.manufacturer.trim()) {
    details.push({ label: "Manufacturer", value: item.manufacturer.trim() });
  }
  if (item.packSize && item.packSize.trim()) {
    details.push({ label: "Pack Size", value: item.packSize.trim() });
  }
  if (item.category && item.category.trim()) {
    details.push({ label: "Category", value: item.category.trim() });
  }
  if (showMrp) {
    const formattedMrp = formatOptionalPrice(item.mrp);
    if (formattedMrp) details.push({ label: "MRP", value: formattedMrp });
  }
  if (showHospitalPrices) {
    const formattedPtr = formatOptionalPrice(item.ptr);
    if (formattedPtr) details.push({ label: "PTR", value: formattedPtr });
    const formattedPtc = formatOptionalPrice(item.ptc);
    if (formattedPtc) details.push({ label: "PTC", value: formattedPtc });
  }

  return details;
}

export function MedicineStockTable({
  records,
  showMrp,
  showHospitalPrices,
  showStockStatus,
  sortField,
  sortDirection,
  onToggleSort,
}: MedicineStockTableProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleRow = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-w-0 max-w-full">
      {/* Desktop Structured Data Table (lg+ / 1024px+) — NO internal vertical scroll */}
      <div className="hidden lg:block rounded-3xl border border-border bg-white shadow-card">
        <div className="w-full overflow-x-auto rounded-3xl">
          <table className="w-full border-collapse text-left min-w-[700px]">
            <thead className="bg-mint-surface border-b border-border">
              <tr className="text-[12px] font-semibold uppercase tracking-[0.06em] text-primary-dark">
                <th scope="col" className="py-3.5 pl-5 pr-3 w-[38%]">
                  <button
                    type="button"
                    onClick={() => onToggleSort("name")}
                    className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.06em] text-primary-dark hover:text-primary transition-colors cursor-pointer"
                  >
                    <span>Medicine Name</span>
                    <SortIcon active={sortField === "name"} direction={sortDirection} />
                  </button>
                </th>
                <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                  Strength
                </th>
                <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                  Dosage Form
                </th>
                {showMrp ? (
                  <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                    MRP
                  </th>
                ) : null}
                {showHospitalPrices ? (
                  <>
                    <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                      PTR
                    </th>
                    <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                      PTC
                    </th>
                  </>
                ) : null}
                {showStockStatus ? (
                  <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                    Availability
                  </th>
                ) : null}
                <th scope="col" className="py-3.5 pl-3 pr-5 whitespace-nowrap text-right">
                  <button
                    type="button"
                    onClick={() => onToggleSort("lastUpdated")}
                    className="inline-flex items-center justify-end gap-1 font-semibold uppercase tracking-[0.06em] text-primary-dark hover:text-primary transition-colors cursor-pointer ml-auto"
                  >
                    <span>Last Updated</span>
                    <SortIcon active={sortField === "lastUpdated"} direction={sortDirection} />
                  </button>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border text-[13.5px] leading-snug">
              {records.map((item) => {
                const secondaryParts: string[] = [];
                if (item.brandName && item.brandName.trim() && item.brandName !== item.name) {
                  secondaryParts.push(item.brandName.trim());
                }
                if (item.genericName && item.genericName.trim()) {
                  secondaryParts.push(item.genericName.trim());
                }
                if (item.manufacturer && item.manufacturer.trim()) {
                  secondaryParts.push(item.manufacturer.trim());
                }
                if (item.packSize && item.packSize.trim()) {
                  secondaryParts.push(item.packSize.trim());
                }

                const formattedMrp = showMrp ? formatOptionalPrice(item.mrp) : null;
                const formattedPtr = showHospitalPrices ? formatOptionalPrice(item.ptr) : null;
                const formattedPtc = showHospitalPrices ? formatOptionalPrice(item.ptc) : null;

                return (
                  <tr
                    key={item.id}
                    className="transition-colors duration-150 hover:bg-mint-surface/55"
                  >
                    <td className="py-3.5 pl-5 pr-3 align-top">
                      <div className="font-bold text-ink wrap-anywhere">{item.name}</div>
                      {secondaryParts.length > 0 ? (
                        <div className="mt-0.5 text-[12px] text-muted wrap-anywhere">
                          {secondaryParts.join(" · ")}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      <span className="inline-flex rounded-full bg-accent/70 px-2.5 py-0.5 text-[12px] font-bold text-[#3c3008] leading-snug">
                        {item.strength}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 align-top text-ink/85 whitespace-nowrap">
                      {item.dosageForm}
                    </td>
                    {showMrp ? (
                      <td className="py-3.5 px-3 align-top font-medium text-ink tabular-nums whitespace-nowrap">
                        {formattedMrp ?? ""}
                      </td>
                    ) : null}
                    {showHospitalPrices ? (
                      <>
                        <td className="py-3.5 px-3 align-top font-medium text-ink tabular-nums whitespace-nowrap">
                          {formattedPtr ?? ""}
                        </td>
                        <td className="py-3.5 px-3 align-top font-medium text-ink tabular-nums whitespace-nowrap">
                          {formattedPtc ?? ""}
                        </td>
                      </>
                    ) : null}
                    {showStockStatus ? (
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <StockAvailabilityBadge status={item.status} />
                      </td>
                    ) : null}
                    <td className="py-3.5 pl-3 pr-5 align-top text-right text-muted tabular-nums whitespace-nowrap">
                      {formatStockDate(item.lastUpdatedIso)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Compact Cards (< 1024px) — 1 col mobile, 2 col tablet, zero overflow */}
      <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">
        {records.map((item) => {
          const optionalDetails = getOptionalDetails(item, showMrp, showHospitalPrices);
          const hasOptionalDetails = optionalDetails.length > 0;
          const isExpanded = Boolean(expandedIds[item.id]);
          const detailsId = `medicine-row-details-${item.id}`;

          return (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-border bg-white shadow-card min-w-0"
            >
              {/* Always-visible primary details */}
              <div className="p-3.5 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2.5">
                  <h3 className="text-[15px] font-bold text-ink leading-snug wrap-anywhere min-w-0">
                    {item.name}
                  </h3>
                  <span className="shrink-0 max-w-[46%] truncate rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-[#3c3008]">
                    {item.strength}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                  <span className="rounded-full bg-surface border border-border px-2.5 py-0.5 font-medium text-ink/85">
                    {item.dosageForm}
                  </span>
                  <span className="tabular-nums">
                    Updated {formatStockDate(item.lastUpdatedIso)}
                  </span>
                </div>

                <div className="mt-auto pt-2.5">
                  {showStockStatus ? (
                    <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                        Availability
                      </span>
                      <StockAvailabilityBadge status={item.status} />
                    </div>
                  ) : null}

                  {hasOptionalDetails ? (
                    <button
                      type="button"
                      onClick={() => toggleRow(item.id)}
                      aria-expanded={isExpanded}
                      aria-controls={detailsId}
                      className="mt-2.5 flex min-h-[38px] w-full items-center justify-between rounded-xl bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-primary-dark hover:bg-mint transition-colors cursor-pointer"
                    >
                      <span>{isExpanded ? "Hide details" : "View details"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Expandable optional details (only non-null values) */}
              {hasOptionalDetails && isExpanded ? (
                <dl
                  id={detailsId}
                  className="border-t border-border bg-mint-surface/55 rounded-b-2xl px-3.5 py-3 grid grid-cols-1 xs:grid-cols-2 gap-x-4 gap-y-2 text-[12.5px]"
                >
                  {optionalDetails.map((detail) => (
                    <div
                      key={detail.label}
                      className={`min-w-0 ${
                        detail.label === "Generic Name" || detail.label === "Manufacturer"
                          ? "xs:col-span-2"
                          : ""
                      }`}
                    >
                      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-muted">
                        {detail.label}
                      </dt>
                      <dd className="mt-0.5 text-ink/90 wrap-anywhere">{detail.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
