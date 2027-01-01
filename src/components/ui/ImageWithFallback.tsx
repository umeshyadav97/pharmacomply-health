"use client";

import { useEffect, useState, type ReactNode } from "react";

type ImageWithFallbackProps = {
  src?: string | null;
  alt: string;
  className?: string;
  fallback: ReactNode;
  width?: number;
  height?: number;
  loading?: "eager" | "lazy";
  decoding?: "async" | "sync" | "auto";
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
};

/**
 * Renders a public image directly (Cloudflare Workers compatible with unoptimized images)
 * and switches cleanly to `fallback` when `src` is missing, empty, or fails to load.
 */
export function ImageWithFallback({
  src,
  alt,
  className,
  fallback,
  width,
  height,
  loading = "lazy",
  decoding = "async",
  referrerPolicy = "no-referrer",
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <>{fallback}</>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      referrerPolicy={referrerPolicy}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
