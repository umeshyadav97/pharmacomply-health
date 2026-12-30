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
  const showPageControls = totalPages > 1;
  const showPageSizeSelector = totalItems > PAGE_SIZE_OPTIONS[0];

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-border bg-white px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-card">
      {/* Range & optional page size selector — always aligned on one row on mobile */}
      <div className="flex items-center justify-between sm:justify-start gap-3 text-[12.5px] sm:text-[13px] text-muted min-w-0">
        <span className="tabular-nums truncate">
          Showing{" "}
          <strong className="font-semibold text-ink">
            {startIndex + 1}–{endIndex}
          </strong>{" "}
          of <strong className="font-semibold text-ink">{totalItems}</strong>
          {isFiltered ? (
            <span className="hidden sm:inline">
              {" "}
              (from {totalPublishedRecords} published)
            </span>
          ) : (
            <span className="hidden sm:inline"> published records</span>
          )}
          <span className="sm:hidden">
            {totalItems === 1 ? " record" : " records"}
          </span>
        </span>

        {showPageSizeSelector ? (
          <div className="flex items-center gap-1.5 shrink-0">
            <label
              htmlFor="stock-page-size"
              className="text-[12px] font-medium text-muted"
            >
              Rows
            </label>
            <select
              id="stock-page-size"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="min-h-[34px] rounded-lg border border-border bg-surface pl-2.5 pr-6 py-1 text-[12.5px] font-semibold text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 cursor-pointer"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {/* Prev / Page indicator / Next — shown only when there are multiple pages */}
      {showPageControls ? (
        <div className="flex items-center justify-between sm:justify-end gap-2 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-border">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border bg-white px-3 py-1 text-[12.5px] font-semibold text-ink transition-colors hover:bg-mint-surface hover:text-primary-dark disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Prev</span>
          </button>

          <span className="px-2 text-[12.5px] font-medium text-muted whitespace-nowrap tabular-nums">
            <strong className="font-bold text-ink">{currentPage}</strong> /{" "}
            <strong className="font-bold text-ink">{totalPages}</strong>
          </span>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border bg-white px-3 py-1 text-[12.5px] font-semibold text-ink transition-colors hover:bg-mint-surface hover:text-primary-dark disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
