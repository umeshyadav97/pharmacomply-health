"use client";

import { useState } from "react";
import { ArrowUpDown, ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from "lucide-react";
import { SearchInput } from "@/components/ui/SearchInput";
import type { StockStatus } from "@/types/pharmacy";

export type StockSortField = "name" | "lastUpdated";
export type StockSortDirection = "asc" | "desc";

type MedicineStockFiltersProps = {
  query: string;
  onQueryChange: (value: string) => void;
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  dosageForms: string[];
  selectedDosageForm: string;
  onDosageFormChange: (value: string) => void;
  selectedAvailability: "ALL" | StockStatus;
  onAvailabilityChange: (value: "ALL" | StockStatus) => void;
  sortField: StockSortField;
  sortDirection: StockSortDirection;
  onSortChange: (field: StockSortField, direction: StockSortDirection) => void;
  showAvailabilityFilter: boolean;
  showLastStockUpdate?: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  totalFiltered: number;
  totalRecords: number;
};

const SELECT_CLASSES =
  "w-full min-h-[42px] rounded-full border border-border bg-surface px-3.5 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-white hover:border-primary/30 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 cursor-pointer";

export function MedicineStockFilters({
  query,
  onQueryChange,
  categories,
  selectedCategory,
  onCategoryChange,
  dosageForms,
  selectedDosageForm,
  onDosageFormChange,
  selectedAvailability,
  onAvailabilityChange,
  sortField,
  sortDirection,
  onSortChange,
  showAvailabilityFilter,
  showLastStockUpdate = true,
  hasActiveFilters,
  onResetFilters,
  totalFiltered,
  totalRecords,
}: MedicineStockFiltersProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const sortValue = `${sortField}:${sortDirection}`;
  const hasCategories = categories.length > 0;
  const hasDosageForms = dosageForms.length > 0;
  const hasAnyDropdown = hasCategories || hasDosageForms || showAvailabilityFilter;

  const activeDropdownCount =
    (hasCategories && selectedCategory !== "ALL" ? 1 : 0) +
    (hasDosageForms && selectedDosageForm !== "ALL" ? 1 : 0) +
    (showAvailabilityFilter && selectedAvailability !== "ALL" ? 1 : 0);

  return (
    <div className="rounded-3xl border border-border bg-white p-3.5 sm:p-4 lg:p-5 shadow-card flex flex-col gap-3">
      {/* Desktop: Single neat responsive row (lg+) */}
      <div className="hidden lg:flex lg:items-center gap-2.5">
        <SearchInput
          id="stock-table-search-desktop"
          value={query}
          onChange={onQueryChange}
          placeholder="Search medicine, brand, or generic name…"
          ariaLabel="Search medicines by name, brand name, or generic name"
          className="flex-1 min-w-[240px]"
        />

        {hasCategories ? (
          <div className="w-[155px] shrink-0">
            <label htmlFor="filter-category-desktop" className="sr-only">
              Filter by category
            </label>
            <select
              id="filter-category-desktop"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className={SELECT_CLASSES}
            >
              <option value="ALL">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {hasDosageForms ? (
          <div className="w-[150px] shrink-0">
            <label htmlFor="filter-dosage-desktop" className="sr-only">
              Filter by dosage form
            </label>
            <select
              id="filter-dosage-desktop"
              value={selectedDosageForm}
              onChange={(e) => onDosageFormChange(e.target.value)}
              className={SELECT_CLASSES}
            >
              <option value="ALL">All forms</option>
              {dosageForms.map((form) => (
                <option key={form} value={form}>
                  {form}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {showAvailabilityFilter ? (
          <div className="w-[152px] shrink-0">
            <label htmlFor="filter-availability-desktop" className="sr-only">
              Filter by stock availability
            </label>
            <select
              id="filter-availability-desktop"
              value={selectedAvailability}
              onChange={(e) =>
                onAvailabilityChange(e.target.value as "ALL" | StockStatus)
              }
              className={SELECT_CLASSES}
            >
              <option value="ALL">All availability</option>
              <option value="Available">Available</option>
              <option value="Limited Stock">Limited Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        ) : null}

        <div className="relative w-[170px] shrink-0">
          <label htmlFor="sort-stock-desktop" className="sr-only">
            Sort medicine stock
          </label>
          <ArrowUpDown
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted"
            aria-hidden="true"
          />
          <select
            id="sort-stock-desktop"
            value={sortValue}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(":") as [
                StockSortField,
                StockSortDirection,
              ];
              onSortChange(field, dir);
            }}
            className={`${SELECT_CLASSES} pl-8 bg-white`}
          >
            <option value="name:asc">Name (A → Z)</option>
            <option value="name:desc">Name (Z → A)</option>
            {showLastStockUpdate ? (
              <>
                <option value="lastUpdated:desc">Newest first</option>
                <option value="lastUpdated:asc">Oldest first</option>
              </>
            ) : null}
          </select>
        </div>
      </div>

      {/* Mobile & Tablet (< lg): Full-width search + expandable filter section */}
      <div className="lg:hidden flex flex-col gap-2.5">
        <SearchInput
          id="stock-table-search-mobile"
          value={query}
          onChange={onQueryChange}
          placeholder="Search medicine, brand, or generic name…"
          ariaLabel="Search medicines by name, brand name, or generic name"
        />

        <div className="flex items-center gap-2">
          {hasAnyDropdown ? (
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              aria-controls="mobile-stock-filters-panel"
              className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                mobileFiltersOpen || activeDropdownCount > 0
                  ? "bg-mint border-primary/30 text-primary-dark"
                  : "bg-surface border-border text-ink hover:bg-mint-surface"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Filters</span>
              {activeDropdownCount > 0 ? (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-white">
                  {activeDropdownCount}
                </span>
              ) : null}
              {mobileFiltersOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0 ml-auto" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 ml-auto" aria-hidden="true" />
              )}
            </button>
          ) : null}

          <div className="relative flex-1 min-w-0">
            <label htmlFor="sort-stock-mobile" className="sr-only">
              Sort medicine stock
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted"
              aria-hidden="true"
            />
            <select
              id="sort-stock-mobile"
              value={sortValue}
              onChange={(e) => {
                const [field, dir] = e.target.value.split(":") as [
                  StockSortField,
                  StockSortDirection,
                ];
                onSortChange(field, dir);
              }}
              className={`${SELECT_CLASSES} pl-8 bg-white`}
            >
              <option value="name:asc">Name (A → Z)</option>
              <option value="name:desc">Name (Z → A)</option>
              <option value="lastUpdated:desc">Newest first</option>
              <option value="lastUpdated:asc">Oldest first</option>
            </select>
          </div>
        </div>

        {hasAnyDropdown && mobileFiltersOpen ? (
          <div
            id="mobile-stock-filters-panel"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-border"
          >
            {hasCategories ? (
              <div className="min-w-0">
                <label
                  htmlFor="filter-category-mobile"
                  className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted mb-1 px-1"
                >
                  Category
                </label>
                <select
                  id="filter-category-mobile"
                  value={selectedCategory}
                  onChange={(e) => onCategoryChange(e.target.value)}
                  className={SELECT_CLASSES}
                >
                  <option value="ALL">All categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {hasDosageForms ? (
              <div className="min-w-0">
                <label
                  htmlFor="filter-dosage-mobile"
                  className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted mb-1 px-1"
                >
                  Dosage Form
                </label>
                <select
                  id="filter-dosage-mobile"
                  value={selectedDosageForm}
                  onChange={(e) => onDosageFormChange(e.target.value)}
                  className={SELECT_CLASSES}
                >
                  <option value="ALL">All dosage forms</option>
                  {dosageForms.map((form) => (
                    <option key={form} value={form}>
                      {form}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {showAvailabilityFilter ? (
              <div className="min-w-0">
                <label
                  htmlFor="filter-availability-mobile"
                  className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted mb-1 px-1"
                >
                  Availability
                </label>
                <select
                  id="filter-availability-mobile"
                  value={selectedAvailability}
                  onChange={(e) =>
                    onAvailabilityChange(e.target.value as "ALL" | StockStatus)
                  }
                  className={SELECT_CLASSES}
                >
                  <option value="ALL">All availability</option>
                  <option value="Available">Available</option>
                  <option value="Limited Stock">Limited Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Meta summary row */}
      <div className="pt-2.5 border-t border-border flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-muted">
        <p className="tabular-nums">
          Showing <strong className="font-semibold text-ink">{totalFiltered}</strong> of{" "}
          <strong className="font-semibold text-ink">{totalRecords}</strong>{" "}
          {totalRecords === 1 ? "record" : "records"}
          {hasActiveFilters ? (
            <span className="ml-1.5 text-primary-dark font-medium">
              (filtered{activeDropdownCount > 0 ? ` · ${activeDropdownCount} active` : ""})
            </span>
          ) : null}
        </p>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-mint border border-primary/20 px-3 py-1 text-[12px] font-semibold text-primary-dark hover:bg-primary/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
