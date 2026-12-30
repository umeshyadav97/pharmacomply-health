import { DEFAULT_PHARMACY_THEME, pharmacies, pharmacySlugs } from "@/data/pharmacies";
import type {
  MedicineStock,
  Pharmacy,
  PharmacyTheme,
  PharmacyThemeOverride,
  StockFreshnessState,
  StockStatus,
  StockUpdateAuditEntry,
} from "@/types/pharmacy";

const WEEKLY_FRESHNESS_DAYS = 7;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

const IST_DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an ISO-8601 stock timestamp consistently on both server and client
 * (Asia/Kolkata timezone) so there are zero SSR/hydration mismatches.
 */
export function formatStockDate(iso?: string | null): string {
  if (!iso) return "—";
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return "—";
  return IST_DATE_FORMATTER.format(new Date(parsed));
}

/**
 * Formats optional numeric prices safely; returns null when missing or invalid
 * so UI components never display `null`, `undefined`, or invented values.
 */
export function formatOptionalPrice(amount?: number | null): string | null {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    return null;
  }
  return INR_FORMATTER.format(amount);
}

/**
 * Resolves a single pharmacy tenant record strictly by URL slug.
 * Structured to swap cleanly to Supabase (and subdomain/custom-domain lookup)
 * with tenant-isolated queries (`eq("slug", normalized)`).
 */
export function resolvePharmacyBySlug(slug: string): Pharmacy | null {
  const normalized = slug.trim().toLowerCase();
  if (!normalized || !Object.prototype.hasOwnProperty.call(pharmacies, normalized)) {
    return null;
  }
  return pharmacies[normalized] ?? null;
}

export function getAllPharmacySlugs(): string[] {
  return pharmacySlugs;
}

export function getAllPharmacies(): Pharmacy[] {
  return Object.values(pharmacies);
}

/**
 * Merges an optional per-pharmacy theme override with safe PharmaComply defaults.
 */
export function resolvePharmacyTheme(override?: PharmacyThemeOverride): PharmacyTheme {
  return {
    primary: override?.primary?.trim() || DEFAULT_PHARMACY_THEME.primary,
    primaryDark: override?.primaryDark?.trim() || DEFAULT_PHARMACY_THEME.primaryDark,
    secondary: override?.secondary?.trim() || DEFAULT_PHARMACY_THEME.secondary,
    mint: override?.mint?.trim() || DEFAULT_PHARMACY_THEME.mint,
    mintSurface: override?.mintSurface?.trim() || DEFAULT_PHARMACY_THEME.mintSurface,
    surface: override?.surface?.trim() || DEFAULT_PHARMACY_THEME.surface,
    background: override?.background?.trim() || DEFAULT_PHARMACY_THEME.background,
    text: override?.text?.trim() || DEFAULT_PHARMACY_THEME.text,
    muted: override?.muted?.trim() || DEFAULT_PHARMACY_THEME.muted,
    border: override?.border?.trim() || DEFAULT_PHARMACY_THEME.border,
    accent: override?.accent?.trim() || DEFAULT_PHARMACY_THEME.accent,
  };
}

/**
 * Returns ONLY publicly published stock records (never private drafts).
 * Mirrors the future Supabase RLS/query filter: `.eq("pharmacy_id", id).eq("is_published", true)`.
 */
export function getPublishedStockRecords(pharmacy: Pharmacy): MedicineStock[] {
  if (!pharmacy.stockMeta.isPublished) {
    return [];
  }
  return pharmacy.stock.filter((record) => record.isPublished === true);
}

/**
 * Returns true only when optional MRP display is enabled for the pharmacy
 * AND at least one published record contains a numeric MRP value.
 */
export function hasOptionalMrpDisclosure(
  pharmacy: Pharmacy,
  records: MedicineStock[]
): boolean {
  if (!pharmacy.websiteSettings.showMrpDisclosure) {
    return false;
  }
  return records.some((item) => typeof item.mrp === "number" && Number.isFinite(item.mrp));
}

export type HospitalDisclosureCompleteness = {
  totalRecords: number;
  completeRecords: number;
  incompleteRecords: number;
  missingManufacturer: number;
  missingBrandName: number;
  missingGenericName: number;
  missingPtr: number;
  missingPtc: number;
};

/**
 * Checks completeness of the five reported hospital/in-patient medicine disclosure
 * fields without inventing values or treating missing prices as zero.
 */
export function computeHospitalDisclosureCompleteness(
  records: MedicineStock[]
): HospitalDisclosureCompleteness {
  let missingManufacturer = 0;
  let missingBrandName = 0;
  let missingGenericName = 0;
  let missingPtr = 0;
  let missingPtc = 0;
  let incompleteRecords = 0;

  for (const item of records) {
    const noMfg = !item.manufacturer || !item.manufacturer.trim();
    const noBrand = !item.brandName || !item.brandName.trim();
    const noGeneric = !item.genericName || !item.genericName.trim();
    const noPtr = typeof item.ptr !== "number" || !Number.isFinite(item.ptr);
    const noPtc = typeof item.ptc !== "number" || !Number.isFinite(item.ptc);

    if (noMfg) missingManufacturer++;
    if (noBrand) missingBrandName++;
    if (noGeneric) missingGenericName++;
    if (noPtr) missingPtr++;
    if (noPtc) missingPtc++;

    if (noMfg || noBrand || noGeneric || noPtr || noPtc) {
      incompleteRecords++;
    }
  }

  return {
    totalRecords: records.length,
    completeRecords: records.length - incompleteRecords,
    incompleteRecords,
    missingManufacturer,
    missingBrandName,
    missingGenericName,
    missingPtr,
    missingPtc,
  };
}

/**
 * Returns true only when a pharmacy is configured as a qualifying
 * hospital/in-patient pharmacy AND has verified numeric PTR/PTC values on at least one record.
 */
export function hasVerifiedHospitalPriceDisclosure(
  pharmacy: Pharmacy,
  records: MedicineStock[]
): boolean {
  if (!pharmacy.isHospitalPharmacy || !pharmacy.websiteSettings.showHospitalPriceDisclosure) {
    return false;
  }
  return records.some(
    (item) =>
      (typeof item.ptr === "number" && Number.isFinite(item.ptr)) ||
      (typeof item.ptc === "number" && Number.isFinite(item.ptc))
  );
}

/**
 * Pure helper modelling the weekly owner quick-update workflow:
 * updates ONLY `status` and sets `lastUpdatedIso` using a server-supplied timestamp
 * while recording an audit entry with `updatedBy`.
 */
export function applyWeeklyStatusUpdate(
  medicine: MedicineStock,
  nextStatus: StockStatus,
  updatedBy: string,
  serverTimestampIso: string
): { updated: MedicineStock; auditEntry: StockUpdateAuditEntry } {
  return {
    updated: {
      ...medicine,
      status: nextStatus,
      lastUpdatedIso: serverTimestampIso,
    },
    auditEntry: {
      medicineId: medicine.id,
      previousStatus: medicine.status,
      newStatus: nextStatus,
      updatedAtIso: serverTimestampIso,
      updatedBy,
    },
  };
}

/**
 * Computes weekly stock freshness strictly from the actual published timestamp.
 * - Current: updated within the last 7 days
 * - Update Due: more than 7 days since the last update
 * - Not Published: no published timestamp available
 */
export function computeStockFreshness(
  pharmacy: Pharmacy,
  referenceDate: Date = new Date()
): StockFreshnessState {
  const { isPublished, lastPublishedAtIso } = pharmacy.stockMeta;

  if (!isPublished || !lastPublishedAtIso) {
    return {
      status: "unpublished",
      label: "Not Published",
      daysSinceUpdate: null,
      lastUpdatedDisplay: "Not published yet",
      summary:
        "Medicine stock information has not yet been published by this pharmacy. Please contact the pharmacy directly.",
    };
  }

  const publishedTime = Date.parse(lastPublishedAtIso);
  if (Number.isNaN(publishedTime)) {
    return {
      status: "unpublished",
      label: "Not Published",
      daysSinceUpdate: null,
      lastUpdatedDisplay: "Date unavailable",
      summary:
        "A valid stock update timestamp is not available. Please confirm current availability with the pharmacy.",
    };
  }

  const diffMs = Math.max(0, referenceDate.getTime() - publishedTime);
  const daysSinceUpdate = Math.floor(diffMs / MS_PER_DAY);
  const formattedDate = formatStockDate(lastPublishedAtIso);

  if (daysSinceUpdate <= WEEKLY_FRESHNESS_DAYS) {
    const recencyText =
      daysSinceUpdate === 0
        ? "Published today."
        : daysSinceUpdate === 1
          ? "Published 1 day ago (within the 7-day weekly cycle)."
          : `Published ${daysSinceUpdate} days ago (within the 7-day weekly cycle).`;

    return {
      status: "current",
      label: "Current",
      daysSinceUpdate,
      lastUpdatedDisplay: formattedDate,
      summary: `${recencyText} Availability can still change — confirm directly with the pharmacy before visiting.`,
    };
  }

  return {
    status: "update-due",
    label: "Update Due",
    daysSinceUpdate,
    lastUpdatedDisplay: formattedDate,
    summary: `It has been ${daysSinceUpdate} days since the last published stock update (over the 7-day weekly schedule). This information may be outdated — please contact the pharmacy directly to verify availability.`,
  };
}

export function formatTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

/**
 * Generates CSS custom properties for both `--pharmacy-*` branding tokens
 * and legacy `--color-*` aliases used across Tailwind utilities.
 * Semantic status colors (Available / Limited Stock / Out of Stock) are intentionally
 * NOT exposed here so custom pharmacy branding can never override status meaning.
 */
export function getPharmacyThemeStyle(pharmacy: Pharmacy): React.CSSProperties {
  const theme = resolvePharmacyTheme(pharmacy.theme);
  return {
    "--pharmacy-primary": theme.primary,
    "--pharmacy-primary-dark": theme.primaryDark,
    "--pharmacy-secondary": theme.secondary,
    "--pharmacy-mint": theme.mint,
    "--pharmacy-mint-surface": theme.mintSurface,
    "--pharmacy-surface": theme.surface,
    "--pharmacy-background": theme.background,
    "--pharmacy-text": theme.text,
    "--pharmacy-muted": theme.muted,
    "--pharmacy-border": theme.border,
    "--pharmacy-accent": theme.accent,
    "--color-primary": theme.primary,
    "--color-primary-dark": theme.primaryDark,
    "--color-secondary": theme.secondary,
    "--color-mint": theme.mint,
    "--color-mint-surface": theme.mintSurface,
    "--color-surface": theme.surface,
    "--color-background": theme.background,
    "--color-text": theme.text,
    "--color-muted": theme.muted,
    "--color-border": theme.border,
    "--color-accent": theme.accent,
  } as React.CSSProperties;
}
