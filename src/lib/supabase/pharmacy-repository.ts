import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type {
  Json,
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

/**
 * Accepts already-resolved HTTP(S) URLs or root-relative paths.
 * Raw Storage object paths are omitted until the Storage bucket name is confirmed.
 */
function toSafeMediaUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  const trimmed = path.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return undefined;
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

function mapPharmacist(row: PublicPharmacistRow): PharmacistInfo {
  return {
    id: row.id,
    fullName: row.full_name,
    registrationNumber: row.registration_number,
    council: row.council ?? "",
    qualification: row.qualification ?? undefined,
    photoUrl: toSafeMediaUrl(row.photo_path),
    availabilityNote: row.availability_note ?? undefined,
    isPrimary: row.is_primary === true,
    sortOrder: row.sort_order ?? 0,
  };
}

function mapMedicine(row: PublicMedicineRow): MedicineStock {
  return {
    id: row.id,
    name: row.name,
    strength: row.strength,
    dosageForm: row.dosage_form,
    brandName: row.brand_name,
    genericName: row.generic_name,
    manufacturer: row.manufacturer,
    packSize: row.pack_size,
    category: row.category,
    mrp: toNullableNumber(row.mrp),
    ptr: toNullableNumber(row.ptr),
    ptc: toNullableNumber(row.ptc),
    status: parseStockStatus(row.status),
    // `public_medicines` exposes only published records.
    isPublished: true,
    lastUpdatedIso: row.last_updated_at,
  };
}

function buildPublicBaseUrl(slug: string, configuredUrl: string | null | undefined): string {
  const trimmedConfigured = configuredUrl?.trim();
  if (trimmedConfigured) {
    return trimmedConfigured;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (siteUrl) {
    return `${siteUrl}/p/${slug}`;
  }

  return `/p/${slug}`;
}

function mapWebsiteSettings(
  slug: string,
  settings: PharmacySettingsRow | null
): PharmacyWebsiteSettings {
  return {
    announcementText: settings?.announcement_text ?? undefined,
    showStockStatus: settings?.show_stock_status ?? true,
    showCategoryFilters: settings?.show_category_filters ?? true,
    showMrpDisclosure: settings?.show_mrp_disclosure ?? false,
    showHospitalPriceDisclosure: settings?.show_hospital_price_disclosure ?? false,
    stockUpdateFrequency: parseUpdateFrequency(settings?.stock_update_frequency),
    disclosureModeLabel: settings?.disclosure_mode_label ?? undefined,
    publicBaseUrl: buildPublicBaseUrl(slug, settings?.public_base_url),
    customDomain: settings?.custom_domain ?? undefined,
    subdomain: settings?.subdomain ?? undefined,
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
 * Fetches a single active pharmacy profile and its public related records from
 * Supabase, wrapped in React `cache()` so `generateMetadata()` and the page
 * component share one lookup per request.
 *
 * Returns `null` when the slug is empty, missing, or not active.
 * Never uses the service-role key.
 */
export const getPublicPharmacyBySlug = cache(
  async (slug: string): Promise<Pharmacy | null> => {
    const normalizedSlug = slug.trim().toLowerCase();
    if (!normalizedSlug) {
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

    const [
      licencesResult,
      pharmacistsResult,
      settingsResult,
      publicationResult,
      medicinesResult,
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
        .from("pharmacy_settings")
        .select(PHARMACY_SETTINGS_COLUMNS)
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

    const licenceRows = (licencesResult.data ?? []) as PublicDrugLicenceRow[];
    const pharmacistRows = (pharmacistsResult.data ?? []) as PublicPharmacistRow[];
    const settingsRow = (settingsResult.data ?? null) as PharmacySettingsRow | null;
    const publicationRow = (publicationResult.data ?? null) as StockPublicationRow | null;
    const medicineRows = (medicinesResult.data ?? []) as PublicMedicineRow[];

    const seenPharmacistIds = new Set<string>();
    const pharmacists = pharmacistRows
      .filter((row) => {
        if (seenPharmacistIds.has(row.id)) return false;
        seenPharmacistIds.add(row.id);
        return true;
      })
      .map(mapPharmacist);

    const licences = licenceRows.map(mapLicence);
    const stockMeta = mapStockMeta(publicationRow, settingsRow);
    const stock = stockMeta.isPublished ? medicineRows.map(mapMedicine) : [];

    return {
      id: profile.id,
      slug: profile.slug,
      name: profile.name,
      shortName: profile.short_name ?? undefined,
      logoUrl: toSafeMediaUrl(profile.logo_path),
      tagline: profile.tagline ?? "",
      description: profile.description ?? "",
      // `is_demo_data` is not present in `public_pharmacy_profiles`.
      isDemoData: false,
      isHospitalPharmacy: profile.pharmacy_type === "hospital",
      contact: {
        address: profile.address ?? "",
        city: profile.city ?? "",
        state: profile.state ?? "",
        pincode: profile.pincode ?? "",
        phone: profile.phone ?? "",
        alternatePhone: profile.alternate_phone ?? undefined,
        email: profile.email ?? undefined,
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
      websiteSettings: mapWebsiteSettings(profile.slug, settingsRow),
      theme: parseThemeOverride(settingsRow?.theme),
    };
  }
);
