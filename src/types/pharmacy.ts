export type StockStatus = "Available" | "Limited Stock" | "Out of Stock";

/** Domain alias for backward compatibility across helper signatures. */
export type StockAvailability = StockStatus;

export type StockUpdateFrequency =
  | "Weekly"
  | "Daily"
  | "Fortnightly"
  | "Monthly";

export interface MedicineStock {
  id: string;

  // Required fields for the application workflow
  name: string;
  strength?: string | null;
  dosageForm?: string | null;

  // Optional stock quantity fields (only exposed when `show_quantities` is enabled)
  quantity?: number | null;
  stockUnit?: string | null;

  // Optional fields
  brandName?: string | null;
  genericName?: string | null;
  manufacturer?: string | null;
  packSize?: string | null;
  category?: string | null;

  // Pricing (optional / conditional — never invent values)
  mrp?: number | null;
  ptr?: number | null;
  ptc?: number | null;

  // Stock status
  status: StockStatus;

  // Publishing
  isPublished: boolean;

  // System-managed ISO-8601 timestamp (formatted dynamically for display)
  lastUpdatedIso: string;
}

/**
 * Payload used by the simplified weekly status-update workflow:
 * owners select an existing medicine and update ONLY availability status.
 * `lastUpdatedIso` and `updatedBy` are assigned server-side in production.
 */
export interface StockStatusUpdateInput {
  pharmacyId: string;
  medicineId: string;
  status: StockStatus;
}

export interface StockUpdateAuditEntry {
  medicineId: string;
  previousStatus: StockStatus;
  newStatus: StockStatus;
  updatedAtIso: string;
  updatedBy: string;
}

export type DrugLicence = {
  number: string;
  type: string;
  holderName: string;
  premisesAddress: string;
  validFrom?: string;
  validUntil?: string;
  authority?: string;
  isDemoData?: boolean;
};

export type PharmacistInfo = {
  id?: string;
  fullName: string;
  registrationNumber: string;
  council: string;
  qualification?: string;
  photoUrl?: string;
  phone?: string;
  email?: string;
  availabilityNote?: string;
  isPrimary?: boolean;
  sortOrder?: number;
  isDemoData?: boolean;
};

/**
 * Full resolved pharmacy branding palette.
 * Individual pharmacies may supply a partial override; missing keys fall back to PharmaComply defaults.
 */
export type PharmacyTheme = {
  primary: string;
  primaryDark: string;
  secondary: string;
  mint: string;
  mintSurface: string;
  surface: string;
  background: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
};

export type PharmacyThemeOverride = Partial<PharmacyTheme>;

export type PharmacyWebsiteSettings = {
  announcementText?: string;
  showMedicineStock?: boolean;
  showQuantities?: boolean;
  showMedicineBrandName?: boolean;
  showMedicineGenericName?: boolean;
  showMedicineManufacturer?: boolean;
  showLastStockUpdate?: boolean;
  showPublicPhone?: boolean;
  showPublicEmail?: boolean;
  showStockStatus: boolean;
  showCategoryFilters: boolean;
  /** Keep optional until the exact retail website disclosure requirement is confirmed. */
  showMrpDisclosure?: boolean;
  /** Enable only for qualifying hospital/in-patient pharmacies with verified PTR/PTC data. */
  showHospitalPriceDisclosure?: boolean;
  stockUpdateFrequency?: StockUpdateFrequency;
  disclosureModeLabel?: string;
  publicBaseUrl: string;
  customDomain?: string;
  subdomain?: string;
};

export type StockUpdate = {
  isPublished: boolean;
  lastPublishedAtIso: string | null;
  lastPublishedDisplayDate: string;
  lastPublishedDisplayTime: string;
  updateFrequency: StockUpdateFrequency;
  publishSourceNote: string;
};

export type StockFreshnessState = {
  status: "current" | "update-due" | "unpublished";
  label: "Current" | "Update Due" | "Not Published";
  daysSinceUpdate: number | null;
  lastUpdatedDisplay: string;
  summary: string;
};

export type Pharmacy = {
  id: string;
  slug: string;
  name: string;
  shortName?: string;
  /** Optional custom pharmacy logo URL; falls back cleanly to a crisp icon badge when omitted. */
  logoUrl?: string;
  /** Optional uploaded pharmacy store photograph URL (never falls back to `logoUrl`). */
  storePhotoUrl?: string;
  tagline: string;
  description: string;
  isDemoData: boolean;
  /** Indicates a qualifying hospital/in-patient pharmacy for optional PTR/PTC disclosure. */
  isHospitalPharmacy?: boolean;
  hospitalDisclosureNote?: string;
  contact: {
    address: string;
    city: string;
    state: string;
    pincode: string;
    phone: string;
    alternatePhone?: string;
    email?: string;
    hours: string;
    emergencyNote?: string;
    mapUrl?: string;
    coordinates?: { lat: number | null; lng: number | null };
  };
  licences: DrugLicence[];
  licenceHolderName: string;
  pharmacist: PharmacistInfo;
  /** Full list of published pharmacists for this pharmacy (preserves `pharmacist` for backward compatibility). */
  pharmacists?: PharmacistInfo[];
  stock: MedicineStock[];
  stockMeta: StockUpdate;
  websiteSettings: PharmacyWebsiteSettings;
  /** Optional custom branding override; omitted keys gracefully fall back to default PharmaComply theme. */
  theme?: PharmacyThemeOverride;
};
