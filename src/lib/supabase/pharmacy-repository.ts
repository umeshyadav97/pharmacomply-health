import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { PRIMARY_BASE_DOMAIN, RESERVED_SUBDOMAINS } from "@/lib/hostname";
import type {
  Json,
  PharmacyDisplaySettingsRow,
  PharmacySettingsRow,
  PublicDrugLicenceRow,
  PublicMedicineRow,
  PublicPharmacistRow,
  PublicPharmacyProfileRow,
  StockPublicationRow,
} from "@/types/database";
import type {
  DrugLicence,
  MedicineStock,
  PharmacistInfo,
  Pharmacy,
  PharmacyTheme,
  PharmacyThemeOverride,
  PharmacyWebsiteSettings,
  StockStatus,
  StockUpdate,
  StockUpdateFrequency,
} from "@/types/pharmacy";

const PHARMACY_PROFILE_COLUMNS =
  "id, slug, name, short_name, logo_path, tagline, description, pharmacy_type, address, city, state, pincode, phone, alternate_phone, email, opening_hours, emergency_note, map_url, latitude, longitude";

const MEDICINE_COLUMNS =
  "id, pharmacy_id, name, strength, dosage_form, brand_name, generic_name, manufacturer, pack_size, category, quantity, stock_unit, status, mrp, ptr, ptc, last_updated_at";

const DRUG_LICENCE_COLUMNS =
  "id, pharmacy_id, licence_number, licence_type, holder_name, premises_address, valid_from, valid_until, issuing_authority";

const PHARMACIST_COLUMNS =
  "id, pharmacy_id, full_name, registration_number, council, qualification, photo_path, availability_note, is_primary, sort_order";

const PHARMACY_SETTINGS_COLUMNS =
  "pharmacy_id, announcement_text, show_stock_status, show_category_filters, show_mrp_disclosure, show_hospital_price_disclosure, stock_update_frequency, disclosure_mode_label, public_base_url, custom_domain, subdomain, theme";

const PHARMACY_DISPLAY_SETTINGS_COLUMNS =
  "pharmacy_id, show_medicine_stock, show_quantities, show_medicine_brand_name, show_medicine_generic_name, show_medicine_manufacturer, show_last_stock_update";

const STOCK_PUBLICATION_COLUMNS =
  "pharmacy_id, is_published, last_published_at, publish_source_note";

const THEME_KEYS: readonly (keyof PharmacyTheme)[] = [
  "primary",
  "primaryDark",
  "secondary",
  "mint",
  "mintSurface",
  "surface",
  "background",
  "text",
  "muted",
  "border",
  "accent",
];

const IST_DISPLAY_DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const IST_DISPLAY_TIME_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

const FALLBACK_PHARMACIST: PharmacistInfo = {
  fullName: "Not published yet",
  registrationNumber: "—",
  council: "—",
  availabilityNote:
    "Registered pharmacist details have not been published yet. Please contact the pharmacy directly.",
};

function toNullableNumber(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : null;
}

const PHARMACY_IMAGES_BUCKET = "pharmacy-images";

const UUID_PREFIX_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\//i;

const DISALLOWED_STORAGE_SEGMENTS = new Set([
  "licence",
  "licences",
  "license",
  "licenses",
  "private",
  "document",
  "documents",
]);

function normalizeStorageObjectPath(rawPath: string): string | null {
  const withoutLeadingSlash = rawPath.replace(/^\/+/, "");
  const withoutBucketPrefix = withoutLeadingSlash.startsWith(
    `${PHARMACY_IMAGES_BUCKET}/`
  )
    ? withoutLeadingSlash.slice(PHARMACY_IMAGES_BUCKET.length + 1)
    : withoutLeadingSlash;

  const cleaned = withoutBucketPrefix.trim();
  if (!cleaned || cleaned.includes("\\") || /[\u0000-\u001f\u007f]/.test(cleaned)) {
    return null;
  }

  const segments = cleaned.split("/");
  if (
    segments.some(
      (segment) =>
        segment.length === 0 ||
        segment === "." ||
        segment === ".." ||
        DISALLOWED_STORAGE_SEGMENTS.has(segment.toLowerCase())
    )
  ) {
    return null;
  }

  return cleaned;
}

/**
 * Resolves a public image URL from the `pharmacy-images` Supabase Storage bucket.
 *
 * - Passes through valid `https://` / `http://` URLs and local root-relative asset paths (e.g. `/images/...`).
 * - Resolves Storage object paths (e.g. `{pharmacy_id}/logo/logo.webp`,
 *   `{pharmacy_id}/pharmacists/{filename}`) via `supabase.storage.from('pharmacy-images').getPublicUrl(path)`.
 * - Blocks path traversal, backslashes, non-HTTP(S) schemes, and disallowed private/licence folders.
 * - Returns `undefined` for null/empty/invalid paths so UI fallbacks render cleanly.
 */
function resolvePublicImageUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  path: string | null | undefined
): string | undefined {
  if (!path) return undefined;
  const trimmed = path.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  // Reject any other URI scheme (e.g. `javascript:`, `data:`, `blob:`, `file:`).
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return undefined;
  }

  // Keep local static assets (e.g. `/images/...`) untouched while allowing
  // root-prefixed Storage paths (`/{uuid}/...` or `/pharmacy-images/...`) to resolve.
  if (trimmed.startsWith("/")) {
    const withoutSlash = trimmed.slice(1);
    const isStoragePath =
      withoutSlash.startsWith(`${PHARMACY_IMAGES_BUCKET}/`) ||
      UUID_PREFIX_PATTERN.test(withoutSlash);
    if (!isStoragePath) {
      return trimmed.includes("..") || trimmed.includes("\\") ? undefined : trimmed;
    }
  }

  const objectPath = normalizeStorageObjectPath(trimmed);
  if (!objectPath) return undefined;

  const { data } = supabase.storage
    .from(PHARMACY_IMAGES_BUCKET)
    .getPublicUrl(objectPath);

  return data?.publicUrl || undefined;
}

function parseStockStatus(status: string): StockStatus {
  if (
    status === "Available" ||
    status === "Limited Stock" ||
    status === "Out of Stock"
  ) {
    return status;
  }
  return "Out of Stock";
}

function parseUpdateFrequency(
  value: string | null | undefined
): StockUpdateFrequency {
  if (
    value === "Daily" ||
    value === "Weekly" ||
    value === "Fortnightly" ||
    value === "Monthly"
  ) {
    return value;
  }
  return "Weekly";
}

function parseThemeOverride(theme: Json | null | undefined): PharmacyThemeOverride | undefined {
  if (!theme || typeof theme !== "object" || Array.isArray(theme)) {
    return undefined;
  }

  const record = theme as Record<string, unknown>;
  const override: PharmacyThemeOverride = {};

  for (const key of THEME_KEYS) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) {
      override[key] = value.trim();
    }
  }

  return Object.keys(override).length > 0 ? override : undefined;
}

function formatIstDisplayDate(iso: string | null): string {
  if (!iso) return "Not published yet";
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return "Date unavailable";
  return IST_DISPLAY_DATE_FORMATTER.format(new Date(parsed));
}

function formatIstDisplayTime(iso: string | null): string {
  if (!iso) return "—";
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return "—";
  return `${IST_DISPLAY_TIME_FORMATTER.format(new Date(parsed)).toUpperCase()} IST`;
}

function mapLicence(row: PublicDrugLicenceRow): DrugLicence {
  return {
    number: row.licence_number,
    type: row.licence_type,
    holderName: row.holder_name ?? "",
    premisesAddress: row.premises_address ?? "",
    validFrom: row.valid_from ?? undefined,
    validUntil: row.valid_until ?? undefined,
    authority: row.issuing_authority ?? undefined,
  };
}

function mapPharmacist(
  row: PublicPharmacistRow,
  supabase: Awaited<ReturnType<typeof createClient>>,
  contact?: { phone?: string; email?: string }
): PharmacistInfo {
  return {
    id: row.id,
    fullName: row.full_name,
    registrationNumber: row.registration_number,
    council: row.council ?? "",
    qualification: row.qualification ?? undefined,
    photoUrl: resolvePublicImageUrl(supabase, row.photo_path),
    phone: contact?.phone,
    email: contact?.email,
    availabilityNote: row.availability_note ?? undefined,
    isPrimary: row.is_primary === true,
    sortOrder: row.sort_order ?? 0,
  };
}

function mapMedicine(
  row: PublicMedicineRow,
  websiteSettings: PharmacyWebsiteSettings,
  isHospitalPharmacy: boolean
): MedicineStock {
  const showQuantities = websiteSettings.showQuantities ?? true;
  // For hospital/in-patient pharmacies (`pharmacy_type = 'hospital'`), preserve the
  // five reported disclosure fields verbatim without inventing missing values.
  // For retail pharmacies, never expose hospital-specific PTR/PTC values.
  const showBrandName = isHospitalPharmacy
    ? true
    : (websiteSettings.showMedicineBrandName ?? true);
  const showGenericName = isHospitalPharmacy
    ? true
    : (websiteSettings.showMedicineGenericName ?? true);
  const showManufacturer = isHospitalPharmacy
    ? true
    : (websiteSettings.showMedicineManufacturer ?? true);

  return {
    id: row.id,
    name: row.name,
    strength: row.strength ?? null,
    dosageForm: row.dosage_form ?? null,
    quantity: showQuantities ? toNullableNumber(row.quantity) : null,
    stockUnit: showQuantities ? (row.stock_unit ?? null) : null,
    brandName: showBrandName ? row.brand_name : null,
    genericName: showGenericName ? row.generic_name : null,
    manufacturer: showManufacturer ? row.manufacturer : null,
    packSize: row.pack_size,
    category: row.category,
    mrp: toNullableNumber(row.mrp),
    ptr: isHospitalPharmacy ? toNullableNumber(row.ptr) : null,
    ptc: isHospitalPharmacy ? toNullableNumber(row.ptc) : null,
    status: parseStockStatus(row.status),
    // `public_medicines` exposes only published records.
    isPublished: true,
    lastUpdatedIso: row.last_updated_at,
  };
}

const VALID_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const RESERVED_SLUGS = new Set<string>([
  "_next",
  "about",
  "admin",
  "api",
  "assets",
  "auth",
  "contact",
  "dashboard",
  "favicon",
  "health",
  "help",
  "images",
  "login",
  "logout",
  "manifest",
  "medicine-stock",
  "not-found",
  "p",
  "privacy",
  "public",
  "register",
  "robots",
  "settings",
  "signup",
  "sitemap",
  "static",
  "status",
  "support",
  "terms",
]);

function isValidPublicSlug(slug: string): boolean {
  return VALID_SLUG_PATTERN.test(slug) && !RESERVED_SLUGS.has(slug);
}

function normalizeSubdomain(subdomain: string | null | undefined): string | undefined {
  const cleaned = subdomain?.trim().toLowerCase();
  if (!cleaned) return undefined;
  if (RESERVED_SUBDOMAINS.has(cleaned)) return undefined;
  if (!VALID_SLUG_PATTERN.test(cleaned)) return undefined;
  return cleaned;
}

function buildPublicBaseUrl(
  slug: string,
  configuredUrl: string | null | undefined,
  subdomain: string | null | undefined
): string {
  const validSubdomain = normalizeSubdomain(subdomain);
  if (validSubdomain) {
    return `https://${validSubdomain}.${PRIMARY_BASE_DOMAIN}`;
  }

  const trimmedConfigured = configuredUrl?.trim().replace(/\/+$/, "");
  if (trimmedConfigured) {
    try {
      const parsed = new URL(trimmedConfigured);
      const cleanedPath = parsed.pathname.replace(/\/+$/, "");
      if (cleanedPath === "" || cleanedPath === "/") {
        parsed.pathname = `/${slug}`;
      } else if (cleanedPath === `/p/${slug}`) {
        parsed.pathname = `/${slug}`;
      }
      return parsed.toString().replace(/\/+$/, "");
    } catch {
      return trimmedConfigured.replace(/\/p\/([^/?#]+)$/, "/$1");
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (siteUrl) {
    return `${siteUrl}/${slug}`;
  }

  return `/${slug}`;
}

/**
 * Returns the canonical URL for a pharmacy profile or sub-route (e.g. `/medicine-stock`)
 * matching the pharmacy's URL mode (`custom_domain` -> `subdomain` -> path-based `/{slug}`).
 */
export function getPharmacyCanonicalUrl(pharmacy: Pharmacy, subPath = ""): string {
  const normalizedSubPath = subPath ? (subPath.startsWith("/") ? subPath : `/${subPath}`) : "";
  const customDomain = pharmacy.websiteSettings.customDomain
    ?.trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
  if (customDomain) {
    return `https://${customDomain}${normalizedSubPath}`;
  }

  const validSubdomain = normalizeSubdomain(pharmacy.websiteSettings.subdomain);
  if (validSubdomain) {
    return `https://${validSubdomain}.${PRIMARY_BASE_DOMAIN}${normalizedSubPath}`;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (siteUrl) {
    return `${siteUrl}/${pharmacy.slug}${normalizedSubPath}`;
  }

  const baseUrl = pharmacy.websiteSettings.publicBaseUrl.trim().replace(/\/+$/, "");
  if (baseUrl.startsWith("https://") || baseUrl.startsWith("http://")) {
    return `${baseUrl}${normalizedSubPath}`;
  }

  return `/${pharmacy.slug}${normalizedSubPath}`;
}

function mapWebsiteSettings(
  slug: string,
  settings: PharmacySettingsRow | null,
  displaySettings: PharmacyDisplaySettingsRow | null
): PharmacyWebsiteSettings {
  return {
    announcementText: settings?.announcement_text ?? undefined,
    showMedicineStock: displaySettings?.show_medicine_stock ?? true,
    showQuantities: displaySettings?.show_quantities ?? true,
    showMedicineBrandName: displaySettings?.show_medicine_brand_name ?? true,
    showMedicineGenericName: displaySettings?.show_medicine_generic_name ?? true,
    showMedicineManufacturer: displaySettings?.show_medicine_manufacturer ?? true,
    showLastStockUpdate: displaySettings?.show_last_stock_update ?? true,
    showStockStatus: settings?.show_stock_status ?? true,
    showCategoryFilters: settings?.show_category_filters ?? true,
    showMrpDisclosure: settings?.show_mrp_disclosure ?? false,
    showHospitalPriceDisclosure: settings?.show_hospital_price_disclosure ?? false,
    stockUpdateFrequency: parseUpdateFrequency(settings?.stock_update_frequency),
    disclosureModeLabel: settings?.disclosure_mode_label ?? undefined,
    publicBaseUrl: buildPublicBaseUrl(
      slug,
      settings?.public_base_url,
      settings?.subdomain
    ),
    customDomain: settings?.custom_domain ?? undefined,
    subdomain: normalizeSubdomain(settings?.subdomain),
  };
}

function mapStockMeta(
  publication: StockPublicationRow | null,
  settings: PharmacySettingsRow | null
): StockUpdate {
  const isPublished = publication?.is_published === true;
  const lastPublishedAtIso = isPublished ? (publication?.last_published_at ?? null) : null;

  return {
    isPublished,
    lastPublishedAtIso,
    lastPublishedDisplayDate: formatIstDisplayDate(lastPublishedAtIso),
    lastPublishedDisplayTime: formatIstDisplayTime(lastPublishedAtIso),
    updateFrequency: parseUpdateFrequency(settings?.stock_update_frequency),
    publishSourceNote:
      publication?.publish_source_note ??
      (isPublished
        ? "Published by the pharmacy"
        : "Medicine stock information has not been published yet"),
  };
}

/**
 * Shared hydration helper for both slug-based and subdomain-based public lookups.
 * Enforces publication, visibility (when `anon`-readable), and retail/hospital rules.
 */
async function loadPharmacyByProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  profile: PublicPharmacyProfileRow
): Promise<Pharmacy | null> {
    const [
      licencesResult,
      pharmacistsResult,
      pharmacistContactsResult,
      settingsResult,
      displaySettingsResult,
      visibilitySettingsResult,
      publicationResult,
      medicinesResult,
      storePhotoResult,
    ] = await Promise.all([
      supabase
        .from("public_drug_licences")
        .select(DRUG_LICENCE_COLUMNS)
        .eq("pharmacy_id", profile.id)
        .order("valid_until", { ascending: false, nullsFirst: false }),
      supabase
        .from("public_pharmacists")
        .select(PHARMACIST_COLUMNS)
        .eq("pharmacy_id", profile.id)
        .order("is_primary", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("full_name", { ascending: true }),
      supabase
        .from("pharmacists")
        .select("id, phone, email")
        .eq("pharmacy_id", profile.id)
        .eq("is_public", true),
      supabase
        .from("pharmacy_settings")
        .select(PHARMACY_SETTINGS_COLUMNS)
        .eq("pharmacy_id", profile.id)
        .maybeSingle(),
      supabase
        .from("pharmacy_settings")
        .select(PHARMACY_DISPLAY_SETTINGS_COLUMNS)
        .eq("pharmacy_id", profile.id)
        .maybeSingle(),
      supabase
        .from("pharmacy_settings")
        .select("is_published, visibility")
        .eq("pharmacy_id", profile.id)
        .maybeSingle(),
      supabase
        .from("stock_publications")
        .select(STOCK_PUBLICATION_COLUMNS)
        .eq("pharmacy_id", profile.id)
        .maybeSingle(),
      supabase
        .from("public_medicines")
        .select(MEDICINE_COLUMNS)
        .eq("pharmacy_id", profile.id)
        .order("name", { ascending: true }),
      supabase
        .from("pharmacies")
        .select("store_photo_path, show_public_phone, show_public_email")
        .eq("id", profile.id)
        .eq("status", "active")
        .maybeSingle(),
    ]);

    if (licencesResult.error) {
      console.error("[pharmacy-repository] Failed to load public_drug_licences", {
        code: licencesResult.error.code,
        message: licencesResult.error.message,
      });
      throw new Error("Unable to load pharmacy licences");
    }

    if (pharmacistsResult.error) {
      console.error("[pharmacy-repository] Failed to load public_pharmacists", {
        code: pharmacistsResult.error.code,
        message: pharmacistsResult.error.message,
      });
      throw new Error("Unable to load pharmacist details");
    }

    if (medicinesResult.error) {
      console.error("[pharmacy-repository] Failed to load public_medicines", {
        code: medicinesResult.error.code,
        message: medicinesResult.error.message,
      });
      throw new Error("Unable to load published medicines");
    }

    if (settingsResult.error) {
      console.error("[pharmacy-repository] Failed to load pharmacy_settings", {
        code: settingsResult.error.code,
        message: settingsResult.error.message,
        details: settingsResult.error.details,
        hint: settingsResult.error.hint,
      });
      throw new Error("Unable to load pharmacy settings");
    }

    if (publicationResult.error) {
      console.error("[pharmacy-repository] Failed to load stock_publications", {
        code: publicationResult.error.code,
        message: publicationResult.error.message,
        details: publicationResult.error.details,
        hint: publicationResult.error.hint,
      });
      throw new Error("Unable to load stock publication status");
    }

    // Optional website-level publication/visibility columns: enforced immediately
    // once `anon` column-level SELECT is granted; safely ignored on `42501`/`42703`.
    if (!visibilitySettingsResult.error && visibilitySettingsResult.data) {
      const visibilityRow = visibilitySettingsResult.data as {
        is_published?: boolean | null;
        visibility?: string | null;
      };
      if (visibilityRow.is_published === false) {
        return null;
      }
      if (
        typeof visibilityRow.visibility === "string" &&
        visibilityRow.visibility.trim().length > 0 &&
        visibilityRow.visibility.trim().toLowerCase() !== "public"
      ) {
        return null;
      }
    } else if (
      visibilitySettingsResult.error &&
      visibilitySettingsResult.error.code !== "42501" &&
      visibilitySettingsResult.error.code !== "42703"
    ) {
      console.error(
        "[pharmacy-repository] Failed to load pharmacy_settings visibility",
        {
          code: visibilitySettingsResult.error.code,
          message: visibilitySettingsResult.error.message,
        }
      );
      throw new Error("Unable to load pharmacy visibility settings");
    }

    // Optional Website Management display flags: queried separately so the page
    // stays operational if column-level `anon` SELECT has not yet been granted
    // for these 6 columns (`42501`).
    let displaySettingsRow: PharmacyDisplaySettingsRow | null = null;
    if (displaySettingsResult.error) {
      if (
        displaySettingsResult.error.code !== "42501" &&
        displaySettingsResult.error.code !== "42703"
      ) {
        console.error(
          "[pharmacy-repository] Failed to load pharmacy_settings display flags",
          {
            code: displaySettingsResult.error.code,
            message: displaySettingsResult.error.message,
          }
        );
        throw new Error("Unable to load pharmacy display settings");
      }
    } else {
      displaySettingsRow = (displaySettingsResult.data ??
        null) as PharmacyDisplaySettingsRow | null;
    }

    // Read `store_photo_path`, `show_public_phone`, and `show_public_email` from
    // `public.pharmacies` scoped to the active pharmacy returned by
    // `public_pharmacy_profiles`. NULL/missing visibility flags default to `true`
    // for backward compatibility; only explicit `false` hides contact info.
    let storePhotoPath: string | null = null;
    let showPublicPhone = true;
    let showPublicEmail = true;
    if (storePhotoResult.error) {
      if (
        storePhotoResult.error.code !== "42501" &&
        storePhotoResult.error.code !== "42703"
      ) {
        console.error(
          "[pharmacy-repository] Failed to load pharmacies public media/contact flags",
          {
            code: storePhotoResult.error.code,
            message: storePhotoResult.error.message,
          }
        );
      }
    } else if (storePhotoResult.data) {
      const pharmacyExtrasRow = storePhotoResult.data as {
        store_photo_path?: string | null;
        show_public_phone?: boolean | null;
        show_public_email?: boolean | null;
      };
      storePhotoPath = pharmacyExtrasRow.store_photo_path ?? null;
      showPublicPhone = pharmacyExtrasRow.show_public_phone !== false;
      showPublicEmail = pharmacyExtrasRow.show_public_email !== false;
    }

    const licenceRows = (licencesResult.data ?? []) as PublicDrugLicenceRow[];
    const pharmacistRows = (pharmacistsResult.data ?? []) as PublicPharmacistRow[];
    const settingsRow = (settingsResult.data ?? null) as PharmacySettingsRow | null;
    const publicationRow = (publicationResult.data ?? null) as StockPublicationRow | null;
    const medicineRows = (medicinesResult.data ?? []) as PublicMedicineRow[];

    const pharmacistContactMap = new Map<
      string,
      { phone?: string; email?: string }
    >();
    if (pharmacistContactsResult.error) {
      if (
        pharmacistContactsResult.error.code !== "42501" &&
        pharmacistContactsResult.error.code !== "42703"
      ) {
        console.error(
          "[pharmacy-repository] Failed to load pharmacists contact fields",
          {
            code: pharmacistContactsResult.error.code,
            message: pharmacistContactsResult.error.message,
          }
        );
      }
    } else if (pharmacistContactsResult.data) {
      for (const entry of pharmacistContactsResult.data as Array<{
        id: string;
        phone?: string | null;
        email?: string | null;
      }>) {
        pharmacistContactMap.set(entry.id, {
          phone: showPublicPhone ? (entry.phone?.trim() || undefined) : undefined,
          email: showPublicEmail ? (entry.email?.trim() || undefined) : undefined,
        });
      }
    }

    const seenPharmacistIds = new Set<string>();
    const pharmacists = pharmacistRows
      .filter((row) => {
        if (seenPharmacistIds.has(row.id)) return false;
        seenPharmacistIds.add(row.id);
        return true;
      })
      .map((row) => mapPharmacist(row, supabase, pharmacistContactMap.get(row.id)));

    const isHospitalPharmacy = profile.pharmacy_type === "hospital";
    const licences = licenceRows.map(mapLicence);
    const websiteSettings: PharmacyWebsiteSettings = {
      ...mapWebsiteSettings(profile.slug, settingsRow, displaySettingsRow),
      showPublicPhone,
      showPublicEmail,
    };
    const stockMeta = mapStockMeta(publicationRow, settingsRow);
    const shouldShowStock =
      stockMeta.isPublished && (websiteSettings.showMedicineStock ?? true);
    const stock = shouldShowStock
      ? medicineRows.map((row) =>
          mapMedicine(row, websiteSettings, isHospitalPharmacy)
        )
      : [];

    return {
      id: profile.id,
      slug: profile.slug,
      name: profile.name,
      shortName: profile.short_name ?? undefined,
      logoUrl: resolvePublicImageUrl(supabase, profile.logo_path),
      storePhotoUrl: resolvePublicImageUrl(supabase, storePhotoPath),
      tagline: profile.tagline ?? "",
      description: profile.description ?? "",
      // `is_demo_data` is not present in `public_pharmacy_profiles`.
      isDemoData: false,
      isHospitalPharmacy,
      contact: {
        address: profile.address ?? "",
        city: profile.city ?? "",
        state: profile.state ?? "",
        pincode: profile.pincode ?? "",
        phone: showPublicPhone ? (profile.phone ?? "") : "",
        alternatePhone: showPublicPhone
          ? (profile.alternate_phone ?? undefined)
          : undefined,
        email: showPublicEmail ? (profile.email ?? undefined) : undefined,
        hours: profile.opening_hours ?? "Hours not provided",
        emergencyNote: profile.emergency_note ?? undefined,
        mapUrl: profile.map_url ?? undefined,
        coordinates: {
          lat: toNullableNumber(profile.latitude),
          lng: toNullableNumber(profile.longitude),
        },
      },
      licences,
      licenceHolderName:
        licences.find((licence) => licence.holderName.trim().length > 0)?.holderName ??
        "Not listed",
      pharmacist: pharmacists[0] ?? FALLBACK_PHARMACIST,
      pharmacists,
      stock,
      stockMeta,
      websiteSettings,
      theme: parseThemeOverride(settingsRow?.theme),
    };
}

/**
 * Fetches a single active pharmacy profile and its public related records from
 * Supabase by URL slug, wrapped in React `cache()` so `generateMetadata()` and
 * the page component share one lookup per request.
 *
 * Returns `null` when the slug is empty, invalid, reserved, missing, or inactive.
 * Never uses the service-role key.
 */
export const getPublicPharmacyBySlug = cache(
  async (slug: string): Promise<Pharmacy | null> => {
    const normalizedSlug = slug.trim().toLowerCase();
    if (!normalizedSlug || !isValidPublicSlug(normalizedSlug)) {
      return null;
    }

    const supabase = await createClient();

    const { data: profileData, error: profileError } = await supabase
      .from("public_pharmacy_profiles")
      .select(PHARMACY_PROFILE_COLUMNS)
      .eq("slug", normalizedSlug)
      .maybeSingle();

    if (profileError) {
      console.error("[pharmacy-repository] Failed to load public_pharmacy_profiles", {
        code: profileError.code,
        message: profileError.message,
      });
      throw new Error("Unable to load pharmacy profile");
    }

    const profile = profileData as PublicPharmacyProfileRow | null;
    if (!profile) {
      return null;
    }

    return loadPharmacyByProfile(supabase, profile);
  }
);

/**
 * Fetches a single active pharmacy profile by its configured `pharmacy_settings.subdomain`,
 * resolving the associated pharmacy via `pharmacy_id` and enforcing the active-pharmacy
 * view (`public_pharmacy_profiles`), RLS, publication, and visibility rules.
 *
 * Never uses the service-role key.
 */
export const getPublicPharmacyBySubdomain = cache(
  async (subdomain: string): Promise<Pharmacy | null> => {
    const normalized = normalizeSubdomain(subdomain);
    if (!normalized) {
      return null;
    }

    const supabase = await createClient();

    const { data: settingsData, error: settingsError } = await supabase
      .from("pharmacy_settings")
      .select("pharmacy_id, subdomain")
      .eq("subdomain", normalized)
      .maybeSingle();

    if (settingsError) {
      console.error(
        "[pharmacy-repository] Failed to resolve pharmacy_settings.subdomain",
        {
          code: settingsError.code,
          message: settingsError.message,
        }
      );
      throw new Error("Unable to resolve pharmacy subdomain");
    }

    const settingsMatch = settingsData as { pharmacy_id: string } | null;
    if (!settingsMatch?.pharmacy_id) {
      return null;
    }

    const { data: profileData, error: profileError } = await supabase
      .from("public_pharmacy_profiles")
      .select(PHARMACY_PROFILE_COLUMNS)
      .eq("id", settingsMatch.pharmacy_id)
      .maybeSingle();

    if (profileError) {
      console.error(
        "[pharmacy-repository] Failed to load public_pharmacy_profiles by id",
        {
          code: profileError.code,
          message: profileError.message,
        }
      );
      throw new Error("Unable to load pharmacy profile");
    }

    const profile = profileData as PublicPharmacyProfileRow | null;
    if (!profile) {
      return null;
    }

    return loadPharmacyByProfile(supabase, profile);
  }
);
