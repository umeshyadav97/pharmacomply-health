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
  isHospitalPharmacy?: boolean;
  showMrp: boolean;
  showHospitalPrices: boolean;
  showStockStatus: boolean;
  showQuantities?: boolean;
  showBrandName?: boolean;
  showGenericName?: boolean;
  showManufacturer?: boolean;
  showLastStockUpdate?: boolean;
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

function formatAvailableStock(item: MedicineStock): string | null {
  if (typeof item.quantity !== "number" || !Number.isFinite(item.quantity)) {
    return null;
  }
  const unit = item.stockUnit?.trim();
  return unit ? `${item.quantity} ${unit}` : String(item.quantity);
}

function textOrMissing(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

/** Collects non-empty optional secondary metadata lines for retail rendering (never shows null/blank). */
function getOptionalDetails(
  item: MedicineStock,
  options: {
    showMrp: boolean;
    showBrandName: boolean;
    showGenericName: boolean;
    showManufacturer: boolean;
  }
): Array<{ label: string; value: string }> {
  const details: Array<{ label: string; value: string }> = [];

  if (
    options.showBrandName &&
    item.brandName &&
    item.brandName.trim() &&
    item.brandName.trim() !== item.name.trim()
  ) {
    details.push({ label: "Brand Name", value: item.brandName.trim() });
  }
  if (options.showGenericName && item.genericName && item.genericName.trim()) {
    details.push({ label: "Generic Name", value: item.genericName.trim() });
  }
  if (options.showManufacturer && item.manufacturer && item.manufacturer.trim()) {
    details.push({ label: "Manufacturer", value: item.manufacturer.trim() });
  }
  if (item.strength && item.strength.trim()) {
    details.push({ label: "Strength", value: item.strength.trim() });
  }
  if (item.dosageForm && item.dosageForm.trim()) {
    details.push({ label: "Dosage Form", value: item.dosageForm.trim() });
  }
  if (item.packSize && item.packSize.trim()) {
    details.push({ label: "Pack Size", value: item.packSize.trim() });
  }
  if (item.category && item.category.trim()) {
    details.push({ label: "Category", value: item.category.trim() });
  }
  if (options.showMrp) {
    const formattedMrp = formatOptionalPrice(item.mrp);
    if (formattedMrp) details.push({ label: "MRP", value: formattedMrp });
  }

  return details;
}

export function MedicineStockTable({
  records,
  isHospitalPharmacy = false,
  showMrp,
  showHospitalPrices,
  showStockStatus,
  showQuantities = true,
  showBrandName = true,
  showGenericName = true,
  showManufacturer = true,
  showLastStockUpdate = true,
  sortField,
  sortDirection,
  onToggleSort,
}: MedicineStockTableProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleRow = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Retail pharmacies must never display hospital PTR/PTC columns.
  const displayHospitalColumns = Boolean(isHospitalPharmacy && showHospitalPrices);

  // Hide the Available Stock column if disabled OR if zero records carry a quantity value.
  const hasAnyQuantity =
    showQuantities && records.some((item) => formatAvailableStock(item) !== null);

  return (
    <div className="min-w-0 max-w-full">
      {/* Desktop Structured Data Table (lg+ / 1024px+) — NO internal vertical scroll */}
      <div className="hidden lg:block rounded-3xl border border-border bg-white shadow-card">
        <div className="w-full overflow-x-auto rounded-3xl">
          <table
            className={`w-full border-collapse text-left ${
              displayHospitalColumns ? "min-w-[980px]" : "min-w-[640px]"
            }`}
          >
            <thead className="bg-mint-surface border-b border-border">
              <tr className="text-[12px] font-semibold uppercase tracking-[0.06em] text-primary-dark">
                <th
                  scope="col"
                  className={`py-3.5 pl-5 pr-3 ${
                    displayHospitalColumns ? "min-w-[180px]" : "w-[42%]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleSort("name")}
                    className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.06em] text-primary-dark hover:text-primary transition-colors cursor-pointer"
                  >
                    <span>Medicine Name</span>
                    <SortIcon active={sortField === "name"} direction={sortDirection} />
                  </button>
                </th>

                {displayHospitalColumns ? (
                  <>
                    <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                      Manufacturer
                    </th>
                    <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                      Brand Name
                    </th>
                    <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                      Generic Name
                    </th>
                    <th scope="col" className="py-3.5 px-3 whitespace-nowrap text-right">
                      PTR
                    </th>
                    <th scope="col" className="py-3.5 px-3 whitespace-nowrap text-right">
                      PTC
                    </th>
                  </>
                ) : null}

                {hasAnyQuantity ? (
                  <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                    Available Stock
                  </th>
                ) : null}

                {!displayHospitalColumns && showMrp ? (
                  <th scope="col" className="py-3.5 px-3 whitespace-nowrap text-right">
                    MRP
                  </th>
                ) : null}

                {showStockStatus ? (
                  <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                    Availability
                  </th>
                ) : null}

                {showLastStockUpdate ? (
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
                ) : null}
              </tr>
            </thead>

            <tbody className="divide-y divide-border text-[13.5px] leading-snug">
              {records.map((item) => {
                const secondaryParts: string[] = [];
                if (!displayHospitalColumns) {
                  if (
                    showBrandName &&
                    item.brandName &&
                    item.brandName.trim() &&
                    item.brandName.trim() !== item.name.trim()
                  ) {
                    secondaryParts.push(item.brandName.trim());
                  }
                  if (showGenericName && item.genericName && item.genericName.trim()) {
                    secondaryParts.push(item.genericName.trim());
                  }
                  if (showManufacturer && item.manufacturer && item.manufacturer.trim()) {
                    secondaryParts.push(item.manufacturer.trim());
                  }
                }
                if (item.strength && item.strength.trim()) {
                  secondaryParts.push(item.strength.trim());
                }
                if (item.dosageForm && item.dosageForm.trim()) {
                  secondaryParts.push(item.dosageForm.trim());
                }
                if (item.packSize && item.packSize.trim()) {
                  secondaryParts.push(item.packSize.trim());
                }

                const mfg = textOrMissing(item.manufacturer);
                const brand = textOrMissing(item.brandName);
                const generic = textOrMissing(item.genericName);
                const availableStock = hasAnyQuantity ? formatAvailableStock(item) : null;
                const formattedMrp = showMrp ? formatOptionalPrice(item.mrp) : null;
                const formattedPtr = displayHospitalColumns
                  ? formatOptionalPrice(item.ptr)
                  : null;
                const formattedPtc = displayHospitalColumns
                  ? formatOptionalPrice(item.ptc)
                  : null;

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

                    {displayHospitalColumns ? (
                      <>
                        <td className="py-3.5 px-3 align-top wrap-anywhere">
                          {mfg ? (
                            <span className="text-ink/90">{mfg}</span>
                          ) : (
                            <span className="text-[12px] text-muted italic">Not provided</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 align-top wrap-anywhere">
                          {brand ? (
                            <span className="text-ink/90">{brand}</span>
                          ) : (
                            <span className="text-[12px] text-muted italic">Not provided</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 align-top wrap-anywhere">
                          {generic ? (
                            <span className="text-ink/90">{generic}</span>
                          ) : (
                            <span className="text-[12px] text-muted italic">Not provided</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 align-top text-right tabular-nums whitespace-nowrap">
                          {formattedPtr ? (
                            <span className="font-semibold text-ink">{formattedPtr}</span>
                          ) : (
                            <span className="text-[12px] text-muted italic">Not provided</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 align-top text-right tabular-nums whitespace-nowrap">
                          {formattedPtc ? (
                            <span className="font-semibold text-ink">{formattedPtc}</span>
                          ) : (
                            <span className="text-[12px] text-muted italic">Not provided</span>
                          )}
                        </td>
                      </>
                    ) : null}

                    {hasAnyQuantity ? (
                      <td className="py-3.5 px-3 align-top font-semibold text-ink tabular-nums whitespace-nowrap">
                        {availableStock ?? "—"}
                      </td>
                    ) : null}

                    {!displayHospitalColumns && showMrp ? (
                      <td className="py-3.5 px-3 align-top text-right font-medium text-ink tabular-nums whitespace-nowrap">
                        {formattedMrp ?? "—"}
                      </td>
                    ) : null}

                    {showStockStatus ? (
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <StockAvailabilityBadge status={item.status} />
                      </td>
                    ) : null}

                    {showLastStockUpdate ? (
                      <td className="py-3.5 pl-3 pr-5 align-top text-right text-muted tabular-nums whitespace-nowrap">
                        {formatStockDate(item.lastUpdatedIso)}
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Compact Cards (< 1024px) — tight, scannable, zero overflow */}
      <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
        {records.map((item) => {
          const availableStock = hasAnyQuantity ? formatAvailableStock(item) : null;
          const mfg = textOrMissing(item.manufacturer);
          const brand = textOrMissing(item.brandName);
          const generic = textOrMissing(item.genericName);
          const formattedPtr = displayHospitalColumns ? formatOptionalPrice(item.ptr) : null;
          const formattedPtc = displayHospitalColumns ? formatOptionalPrice(item.ptc) : null;

          // Quiet 1-line summary for hospital cards so mobile scrolling stays compact
          const hospitalSummaryParts = [
            brand && brand !== item.name.trim() ? brand : null,
            mfg,
          ].filter((part): part is string => Boolean(part));

          const optionalDetails = displayHospitalColumns
            ? [
                { label: "Manufacturer", value: mfg ?? "Not provided", muted: !mfg },
                { label: "Brand Name", value: brand ?? "Not provided", muted: !brand },
                { label: "Generic Name", value: generic ?? "Not provided", muted: !generic },
                ...(item.strength?.trim()
                  ? [{ label: "Strength", value: item.strength.trim(), muted: false }]
                  : []),
                ...(item.dosageForm?.trim()
                  ? [{ label: "Dosage Form", value: item.dosageForm.trim(), muted: false }]
                  : []),
                ...(item.packSize?.trim()
                  ? [{ label: "Pack Size", value: item.packSize.trim(), muted: false }]
                  : []),
                ...(item.category?.trim()
                  ? [{ label: "Category", value: item.category.trim(), muted: false }]
                  : []),
              ]
            : getOptionalDetails(item, {
                showMrp,
                showBrandName,
                showGenericName,
                showManufacturer,
              }).map((detail) => ({ ...detail, muted: false }));

          const hasOptionalDetails = optionalDetails.length > 0;
          const isExpanded = Boolean(expandedIds[item.id]);
          const detailsId = `medicine-row-details-${item.id}`;

          return (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-border bg-white shadow-card min-w-0"
            >
              <div className="p-3 sm:p-3.5 flex flex-col flex-1 gap-2">
                {/* Primary row: Medicine name + Availability badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[14.5px] font-bold text-ink leading-snug wrap-anywhere">
                      {item.name}
                    </h3>
                    {displayHospitalColumns && hospitalSummaryParts.length > 0 ? (
                      <p className="mt-0.5 text-[12px] text-muted truncate">
                        {hospitalSummaryParts.join(" · ")}
                      </p>
                    ) : null}
                  </div>
                  {showStockStatus ? (
                    <div className="shrink-0">
                      <StockAvailabilityBadge status={item.status} />
                    </div>
                  ) : null}
                </div>

                {/* Compact meta row: Stock quantity · Updated date */}
                {availableStock || showLastStockUpdate ? (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted">
                    {availableStock ? (
                      <span className="font-semibold text-primary-dark tabular-nums">
                        {availableStock}
                      </span>
                    ) : null}
                    {availableStock && showLastStockUpdate ? (
                      <span aria-hidden="true" className="text-border">
                        •
                      </span>
                    ) : null}
                    {showLastStockUpdate ? (
                      <span className="tabular-nums">
                        Updated {formatStockDate(item.lastUpdatedIso)}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {/* Hospital PTR / PTC side-by-side compact strip (always visible, never ₹0.00 for missing) */}
                {displayHospitalColumns ? (
                  <div className="grid grid-cols-2 divide-x divide-border rounded-xl bg-surface px-3 py-2 text-[12px]">
                    <div className="pr-2.5 min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted">
                        PTR
                      </p>
                      <p className="mt-0.5 tabular-nums truncate">
                        {formattedPtr ? (
                          <span className="font-bold text-ink">{formattedPtr}</span>
                        ) : (
                          <span className="text-muted italic">Not provided</span>
                        )}
                      </p>
                    </div>
                    <div className="pl-2.5 min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted">
                        PTC
                      </p>
                      <p className="mt-0.5 tabular-nums truncate">
                        {formattedPtc ? (
                          <span className="font-bold text-ink">{formattedPtc}</span>
                        ) : (
                          <span className="text-muted italic">Not provided</span>
                        )}
                      </p>
                    </div>
                  </div>
                ) : null}

                {hasOptionalDetails ? (
                  <button
                    type="button"
                    onClick={() => toggleRow(item.id)}
                    aria-expanded={isExpanded}
                    aria-controls={detailsId}
                    className="mt-auto flex min-h-[34px] w-full items-center justify-between rounded-xl bg-surface px-3 py-1 text-[12px] font-semibold text-primary-dark hover:bg-mint transition-colors cursor-pointer"
                  >
                    <span>
                      {isExpanded
                        ? "Hide details"
                        : displayHospitalColumns
                          ? "More disclosure details"
                          : "View details"}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                ) : null}
              </div>

              {/* Expandable details drawer — compact full-width label/value rows */}
              {hasOptionalDetails && isExpanded ? (
                <dl
                  id={detailsId}
                  className="border-t border-border bg-mint-surface/55 rounded-b-2xl px-3.5 py-1 divide-y divide-border/75 text-[12.5px]"
                >
                  {optionalDetails.map((detail) => (
                    <div
                      key={detail.label}
                      className="flex items-start justify-between gap-3 py-2 min-w-0"
                    >
                      <dt className="shrink-0 text-[11.5px] font-medium text-muted">
                        {detail.label}
                      </dt>
                      <dd
                        className={`min-w-0 text-right wrap-anywhere leading-snug ${
                          detail.muted
                            ? "text-muted italic"
                            : "font-medium text-ink"
                        }`}
                      >
                        {detail.value}
                      </dd>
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
