"use client";

import { useEffect, useState, type ReactNode } from "react";

type PharmacyOverviewCardProps = {
  pharmacyName: string;
  storePhotoUrl?: string;
  children: ReactNode;
};

/**
 * Wraps the existing Pharmacy Details overview card.
 *
 * - When `storePhotoUrl` is absent or fails to load, renders only `children`
 *   with zero image element, placeholder, or empty container.
 * - When a valid `storePhotoUrl` loads, splits the card into a 2-column grid
 *   with pharmacy details on the left and a flush full-height `object-cover`
 *   image panel on the right (no empty side/top/bottom gaps).
 */
export function PharmacyOverviewCard({
  pharmacyName,
  storePhotoUrl,
  children,
}: PharmacyOverviewCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [storePhotoUrl]);

  const showStorePhoto = Boolean(storePhotoUrl) && !imageFailed;

  if (!showStorePhoto) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-[0_1px_3px_rgba(24,53,44,0.05)]">
        {children}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_1px_3px_rgba(24,53,44,0.05)]">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] md:items-stretch">
        <div className="min-w-0 p-5 sm:p-6">{children}</div>

        <div className="relative w-full h-[220px] sm:h-[260px] md:h-auto overflow-hidden border-t md:border-t-0 md:border-l border-border bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={storePhotoUrl}
            alt={`${pharmacyName} store photograph`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="block h-full w-full md:absolute md:inset-0 object-cover object-center"
            onError={() => setImageFailed(true)}
          />
        </div>
      </div>
    </div>
  );
}
