export const PRIMARY_BASE_DOMAIN = (
  process.env.NEXT_PUBLIC_BASE_DOMAIN?.trim().toLowerCase().replace(/^\.+|\.+$/g, "") ||
  "pharmacomply.health"
);

const VALID_SUBDOMAIN_LABEL = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const RESERVED_SUBDOMAINS = new Set<string>([
  "www",
  "admin",
  "api",
  "app",
  "assets",
  "auth",
  "cdn",
  "dashboard",
  "dev",
  "docs",
  "help",
  "login",
  "mail",
  "preview",
  "staging",
  "static",
  "status",
  "support",
]);

/**
 * Normalizes a raw HTTP Host / X-Forwarded-Host header value into a lowercase hostname
 * without port, trailing dot, or comma-separated proxy hops.
 */
export function normalizeHostname(rawHost: string | null | undefined): string | null {
  if (!rawHost) return null;
  const firstHop = rawHost.split(",")[0]?.trim().toLowerCase();
  if (!firstHop) return null;
  // Strip IPv6 brackets if present or trailing :port
  const withoutPort = firstHop.startsWith("[")
    ? firstHop
    : firstHop.replace(/:\d+$/, "");
  const cleaned = withoutPort.replace(/\.+$/, "");
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Reads the incoming request hostname from Next.js `headers()`.
 * Prefers `host` (authoritative on Cloudflare Workers) and falls back to `x-forwarded-host`.
 */
export function getRequestHostname(headersList: {
  get(name: string): string | null;
}): string | null {
  return normalizeHostname(
    headersList.get("host") || headersList.get("x-forwarded-host")
  );
}

/**
 * Extracts a pharmacy subdomain label ONLY from valid single-label subdomains
 * of `PRIMARY_BASE_DOMAIN` (or `*.localhost` during local development).
 *
 * Returns `null` for:
 * - Root domain (`pharmacomply.health`)
 * - Reserved subdomains (`www`, `admin`, `api`, etc.)
 * - Multi-level subdomains (`a.b.pharmacomply.health`)
 * - `*.workers.dev`, plain `localhost`, IPs, and arbitrary external hostnames
 */
export function extractPharmacySubdomain(
  rawHost: string | null | undefined
): string | null {
  const hostname = normalizeHostname(rawHost);
  if (!hostname) return null;

  // Never treat the root domain or reserved subdomains as a pharmacy
  if (hostname === PRIMARY_BASE_DOMAIN) return null;

  let label: string | null = null;
  const productionSuffix = `.${PRIMARY_BASE_DOMAIN}`;

  if (hostname.endsWith(productionSuffix)) {
    const candidate = hostname.slice(0, -productionSuffix.length);
    if (!candidate || candidate.includes(".")) {
      return null;
    }
    label = candidate;
  } else if (
    process.env.NODE_ENV !== "production" &&
    hostname.endsWith(".localhost")
  ) {
    // Allow `<subdomain>.localhost:3000` for local development testing only.
    const candidate = hostname.slice(0, -".localhost".length);
    if (!candidate || candidate.includes(".")) {
      return null;
    }
    label = candidate;
  }

  if (!label) return null;
  if (RESERVED_SUBDOMAINS.has(label)) return null;
  if (!VALID_SUBDOMAIN_LABEL.test(label)) return null;

  return label;
}
