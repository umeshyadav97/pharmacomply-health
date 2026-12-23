export function MedicineGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="medicine-grid" aria-busy="true" aria-label="Loading medicine stock">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-3xl border border-border bg-white p-4 flex flex-col gap-3"
        >
          <div className="h-28 sm:h-32 w-full rounded-2xl skeleton-shimmer" />
          <div className="h-3 w-1/3 rounded-full skeleton-shimmer" />
          <div className="h-5 w-3/4 rounded-full skeleton-shimmer" />
          <div className="h-3.5 w-2/3 rounded-full skeleton-shimmer" />
          <div className="mt-2 pt-3 border-t border-border flex items-center justify-between gap-2">
            <div className="h-3 w-1/2 rounded-full skeleton-shimmer" />
            <div className="h-5 w-16 rounded-full skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
