"use client";

import { Search, X } from "lucide-react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  id?: string;
  className?: string;
};

export function SearchInput({
  value,
  onChange,
  placeholder = "Search medicines, generics, or manufacturers…",
  ariaLabel = "Search medicines",
  id = "medicine-search",
  className = "",
}: SearchInputProps) {
  return (
    <div className={`relative w-full min-w-0 ${className}`}>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-muted"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full min-h-[46px] rounded-full border border-border bg-white pl-11 pr-11 py-2.5 text-[14px] text-ink placeholder:text-muted/80 shadow-[0_1px_2px_rgba(24,53,44,0.03)] transition-all duration-150 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-mint hover:text-primary-dark transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
