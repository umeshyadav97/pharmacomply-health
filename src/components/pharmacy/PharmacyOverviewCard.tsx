"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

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
 *   with pharmacy details on the left and a flush full-height image panel on
 *   the right (touching top, right, and bottom borders with zero outer gap).
 */
export function PharmacyOverviewCard({
  pharmacyName,
  storePhotoUrl,
  children,
}: PharmacyOverviewCardProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    setImageFailed(false);
    setIsLandscape(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalHeight > 0) {
      setIsLandscape(img.naturalWidth / img.naturalHeight >= 1.35);
    }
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

        <div className="relative w-full h-[210px] sm:h-[240px] md:h-auto overflow-hidden border-t md:border-t-0 md:border-l border-border bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={storePhotoUrl}
            alt={`${pharmacyName} store photograph`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`block h-full w-full md:absolute md:inset-0 ${
              isLandscape ? "object-cover object-center" : "object-contain object-center"
            }`}
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              setIsLandscape(
                naturalHeight > 0 && naturalWidth / naturalHeight >= 1.35
              );
            }}
            onError={() => setImageFailed(true)}
          />
        </div>
      </div>
    </div>
  );
}
