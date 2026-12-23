"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type StockPaginationProps = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  totalPublishedRecords: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

const PAGE_SIZE_OPTIONS = [10, 25, 50];

export function StockPagination({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  totalPublishedRecords,
  startIndex,
  endIndex,
  onPageChange,
  onPageSizeChange,
}: StockPaginationProps) {
  if (totalItems === 0) return null;

  const isFiltered = totalItems !== totalPublishedRecords;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-3xl border border-border bg-white px-4 py-3 sm:px-5 shadow-card">
      {/* Range, total & page size */}
      <div className="flex flex-wrap items-center justify-between sm:justify-start gap-x-4 gap-y-2 text-[12.5px] sm:text-[13px] text-muted">
        <span className="tabular-nums">
          <strong className="font-semibold text-ink">
            {startIndex + 1}–{endIndex}
          </strong>{" "}
          of <strong className="font-semibold text-ink">{totalItems}</strong>
          {isFiltered ? ` (from ${totalPublishedRecords} published)` : " published records"}
        </span>

        <div className="flex items-center gap-1.5">
          <label htmlFor="stock-page-size" className="text-[12px] font-medium text-muted">
            Rows:
          </label>
          <select
            id="stock-page-size"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="min-h-[36px] rounded-full border border-border bg-surface px-3 py-1 text-[12.5px] font-semibold text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 cursor-pointer"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Prev / Page indicator / Next */}
      <div className="flex items-center justify-between sm:justify-end gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-border bg-white px-3 py-1.5 text-[12.5px] sm:text-[13px] font-semibold text-ink transition-colors hover:bg-mint-surface hover:text-primary-dark disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Prev</span>
        </button>

        <span className="px-2 text-[12.5px] font-medium text-muted whitespace-nowrap tabular-nums">
          Page <strong className="font-bold text-ink">{currentPage}</strong> /{" "}
          <strong className="font-bold text-ink">{totalPages}</strong>
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-border bg-white px-3 py-1.5 text-[12.5px] sm:text-[13px] font-semibold text-ink transition-colors hover:bg-mint-surface hover:text-primary-dark disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
