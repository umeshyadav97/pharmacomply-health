export type PharmacyStatus = "active" | "inactive";
export type PharmacyType = "retail" | "hospital";
export type MedicineStatusDb = "Available" | "Limited Stock" | "Out of Stock";
export type StockUpdateFrequencyDb =
  | "Daily"
  | "Weekly"
  | "Fortnightly"
  | "Monthly";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface PublicPharmacyProfileRow {
  id: string;
  slug: string;
  name: string;
  short_name: string | null;
  logo_path: string | null;
  tagline: string | null;
  description: string | null;
  pharmacy_type: PharmacyType;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  alternate_phone: string | null;
  email: string | null;
  opening_hours: string | null;
  emergency_note: string | null;
  map_url: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
}

export interface PublicMedicineRow {
  id: string;
  pharmacy_id: string;
  name: string;
  strength: string | null;
  dosage_form: string | null;
  brand_name: string | null;
  generic_name: string | null;
  manufacturer: string | null;
  pack_size: string | null;
  category: string | null;
  quantity: number | string | null;
  stock_unit: string | null;
  status: MedicineStatusDb;
  mrp: number | string | null;
  ptr: number | string | null;
  ptc: number | string | null;
  last_updated_at: string;
}

export interface PublicDrugLicenceRow {
  id: string;
  pharmacy_id: string;
  licence_number: string;
  licence_type: string;
  holder_name: string | null;
  premises_address: string | null;
  valid_from: string | null;
  valid_until: string | null;
  issuing_authority: string | null;
}

export interface PublicPharmacistRow {
  id: string;
  pharmacy_id: string;
  full_name: string;
  registration_number: string;
  council: string | null;
  qualification: string | null;
  photo_path: string | null;
  availability_note: string | null;
  is_primary: boolean | null;
  sort_order: number | null;
}

export interface PharmacySettingsRow {
  pharmacy_id: string;
  announcement_text: string | null;
  show_stock_status: boolean | null;
  show_category_filters: boolean | null;
  show_mrp_disclosure: boolean | null;
  show_hospital_price_disclosure: boolean | null;
  stock_update_frequency: StockUpdateFrequencyDb | null;
  disclosure_mode_label: string | null;
  public_base_url: string | null;
  custom_domain: string | null;
  subdomain: string | null;
  theme: Json | null;
}

export interface PharmacyDisplaySettingsRow {
  pharmacy_id: string;
  show_medicine_stock: boolean | null;
  show_quantities: boolean | null;
  show_medicine_brand_name: boolean | null;
  show_medicine_generic_name: boolean | null;
  show_medicine_manufacturer: boolean | null;
  show_last_stock_update: boolean | null;
}

export interface StockPublicationRow {
  pharmacy_id: string;
  is_published: boolean | null;
  last_published_at: string | null;
  publish_source_note: string | null;
}

/**
 * Subset of Supabase `public` schema types verified for Phase 1 public reads.
 */
export interface Database {
  public: {
    Tables: {
      pharmacy_settings: {
        Row: PharmacySettingsRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      stock_publications: {
        Row: StockPublicationRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      public_pharmacy_profiles: {
        Row: PublicPharmacyProfileRow;
        Relationships: [];
      };
      public_medicines: {
        Row: PublicMedicineRow;
        Relationships: [];
      };
      public_drug_licences: {
        Row: PublicDrugLicenceRow;
        Relationships: [];
      };
      public_pharmacists: {
        Row: PublicPharmacistRow;
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: {
      pharmacy_status: PharmacyStatus;
      pharmacy_type: PharmacyType;
      medicine_status: MedicineStatusDb;
      stock_update_frequency: StockUpdateFrequencyDb;
    };
    CompositeTypes: Record<string, never>;
  };
}
