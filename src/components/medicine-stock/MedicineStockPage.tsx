"use client";

import { useMemo, useState } from "react";
import { Info, PackageOpen, RotateCcw, SearchX, ShieldAlert } from "lucide-react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { MedicineStockHeader } from "@/components/medicine-stock/MedicineStockHeader";
import {
  MedicineStockFilters,
  type StockSortDirection,
  type StockSortField,
} from "@/components/medicine-stock/MedicineStockFilters";
import { MedicineStockTable } from "@/components/medicine-stock/MedicineStockTable";
import { StockPagination } from "@/components/medicine-stock/StockPagination";
import { HospitalPriceDisclosure } from "@/components/medicine-stock/HospitalPriceDisclosure";
import {
  getPharmacyHomeHref,
  getPharmacyNavItems,
} from "@/lib/navigation";
import {
  getPharmacyThemeStyle,
  type HospitalDisclosureCompleteness,
} from "@/lib/pharmacy-resolver";
import type {
  MedicineStock,
  Pharmacy,
  StockFreshnessState,
  StockStatus,
} from "@/types/pharmacy";

type MedicineStockPageProps = {
  pharmacy: Pharmacy;
  publishedStock: MedicineStock[];
  freshness: StockFreshnessState;
  showMrp: boolean;
  showHospitalPrices: boolean;
  hospitalCompleteness?: HospitalDisclosureCompleteness | null;
  isSubdomainMode?: boolean;
};

export function MedicineStockPage({
  pharmacy,
  publishedStock,
  freshness,
  showMrp,
  showHospitalPrices,
  hospitalCompleteness,
  isSubdomainMode = false,
}: MedicineStockPageProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedDosageForm, setSelectedDosageForm] = useState("ALL");
  const [selectedAvailability, setSelectedAvailability] = useState<"ALL" | StockStatus>("ALL");
  const [sortField, setSortField] = useState<StockSortField>("name");
  const [sortDirection, setSortDirection] = useState<StockSortDirection>("asc");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const themeStyle = getPharmacyThemeStyle(pharmacy);
  const navItems = getPharmacyNavItems(
    pharmacy.slug,
    "medicine-stock",
    isSubdomainMode
  );
  const homeHref = getPharmacyHomeHref(pharmacy.slug, isSubdomainMode);
  const showMedicineStock = pharmacy.websiteSettings.showMedicineStock ?? true;
  const showStockStatus = pharmacy.websiteSettings.showStockStatus;
  const showQuantities = pharmacy.websiteSettings.showQuantities ?? true;
  const showBrandName = pharmacy.websiteSettings.showMedicineBrandName ?? true;
  const showGenericName = pharmacy.websiteSettings.showMedicineGenericName ?? true;
  const showManufacturer = pharmacy.websiteSettings.showMedicineManufacturer ?? true;
  const showLastStockUpdate = pharmacy.websiteSettings.showLastStockUpdate ?? true;

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of publishedStock) {
      if (item.category && item.category.trim()) {
        set.add(item.category.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [publishedStock]);

  const dosageForms = useMemo(() => {
    const set = new Set<string>();
    for (const item of publishedStock) {
      if (item.dosageForm && item.dosageForm.trim()) {
        set.add(item.dosageForm.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [publishedStock]);

  const filteredAndSorted = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = publishedStock.filter((item) => {
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) return false;
      if (selectedDosageForm !== "ALL" && item.dosageForm !== selectedDosageForm) return false;
      if (showStockStatus && selectedAvailability !== "ALL" && item.status !== selectedAvailability) {
        return false;
      }
      if (!normalizedQuery) return true;

      return [
        item.name,
        showBrandName ? (item.brandName ?? "") : "",
        showGenericName ? (item.genericName ?? "") : "",
        showManufacturer ? (item.manufacturer ?? "") : "",
        item.strength ?? "",
      ].some((field) => field.toLowerCase().includes(normalizedQuery));
    });

    return [...filtered].sort((a, b) => {
      if (showLastStockUpdate && sortField === "lastUpdated") {
        const timeA = Date.parse(a.lastUpdatedIso);
        const timeB = Date.parse(b.lastUpdatedIso);
        const diff = (Number.isNaN(timeA) ? 0 : timeA) - (Number.isNaN(timeB) ? 0 : timeB);
        if (diff !== 0) return sortDirection === "asc" ? diff : -diff;
      }
      const nameDiff = a.name.localeCompare(b.name);
      return sortDirection === "asc" ? nameDiff : -nameDiff;
    });
  }, [
    publishedStock,
    query,
    selectedCategory,
    selectedDosageForm,
    selectedAvailability,
    showStockStatus,
    showBrandName,
    showGenericName,
    showManufacturer,
    showLastStockUpdate,
    sortField,
    sortDirection,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredAndSorted.length);
  const pageRecords = filteredAndSorted.slice(startIndex, endIndex);

  const hasActiveFilters =
    query.trim() !== "" ||
    selectedCategory !== "ALL" ||
    selectedDosageForm !== "ALL" ||
    selectedAvailability !== "ALL";

  const handleResetFilters = () => {
    setQuery("");
    setSelectedCategory("ALL");
    setSelectedDosageForm("ALL");
    setSelectedAvailability("ALL");
    setSortField("name");
    setSortDirection("asc");
    setCurrentPage(1);
  };

  const handleToggleSort = (field: StockSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "lastUpdated" ? "desc" : "asc");
    }
    setCurrentPage(1);
  };

  return (
    <div style={themeStyle} className="min-h-screen flex flex-col bg-background text-ink">
      <a
        href="#stock-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary-dark focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to medicine stock table
      </a>

      <AnnouncementBar
        text={pharmacy.websiteSettings.announcementText}
        isDemoData={pharmacy.isDemoData}
      />

      <Header
        pharmacyName={pharmacy.name}
        logoUrl={pharmacy.logoUrl}
        phone={pharmacy.contact.phone}
        navItems={navItems}
        homeHref={homeHref}
      />

      <main id="stock-main-content" className="flex-1 w-full bg-surface">
        <MedicineStockHeader
          pharmacy={pharmacy}
          totalRecords={publishedStock.length}
          freshness={freshness}
          isSubdomainMode={isSubdomainMode}
        />

        <section className="py-5 md:py-7">
          <div className="page-container flex flex-col gap-4 min-w-0">
            {/* Hospital / In-Patient Pharmacy disclosure notice & incomplete-data flag */}
            <HospitalPriceDisclosure
              isEnabled={Boolean(pharmacy.isHospitalPharmacy) && showHospitalPrices}
              pharmacyNote={pharmacy.hospitalDisclosureNote}
              completeness={hospitalCompleteness}
            />

            {/* State checks: disabled -> unpublished -> empty -> filters/table */}
            {!showMedicineStock ? (
              <EmptyState
                icon={<ShieldAlert className="h-6 w-6" aria-hidden="true" />}
                title="Medicine stock display is unavailable"
                description="This pharmacy has chosen not to display its medicine stock list publicly. Please contact the pharmacy directly for availability."
              />
            ) : !pharmacy.stockMeta.isPublished ? (
              <EmptyState
                icon={<ShieldAlert className="h-6 w-6" aria-hidden="true" />}
                title="Stock information not yet published"
                description="This pharmacy has not yet published its weekly medicine stock disclosure. Please check back later or call the pharmacy directly."
              />
            ) : publishedStock.length === 0 ? (
              <EmptyState
                icon={<PackageOpen className="h-6 w-6" aria-hidden="true" />}
                title="No medicines available"
                description="There are currently no published medicine records listed for this pharmacy. Please contact the pharmacy for availability."
              />
            ) : (
              <>
                <MedicineStockFilters
                  query={query}
                  onQueryChange={(value) => {
                    setQuery(value);
                    setCurrentPage(1);
                  }}
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onCategoryChange={(value) => {
                    setSelectedCategory(value);
                    setCurrentPage(1);
                  }}
                  dosageForms={dosageForms}
                  selectedDosageForm={selectedDosageForm}
                  onDosageFormChange={(value) => {
                    setSelectedDosageForm(value);
                    setCurrentPage(1);
                  }}
                  selectedAvailability={selectedAvailability}
                  onAvailabilityChange={(value) => {
                    setSelectedAvailability(value);
                    setCurrentPage(1);
                  }}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSortChange={(field, direction) => {
                    setSortField(field);
                    setSortDirection(direction);
                    setCurrentPage(1);
                  }}
                  showAvailabilityFilter={showStockStatus}
                  showLastStockUpdate={showLastStockUpdate}
                  hasActiveFilters={hasActiveFilters}
                  onResetFilters={handleResetFilters}
                  totalFiltered={filteredAndSorted.length}
                  totalRecords={publishedStock.length}
                />

                {filteredAndSorted.length === 0 ? (
                  <EmptyState
                    icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
                    title="No search results found"
                    description="No published medicine records match your search or selected filters. Try clearing filters to view the full list."
                    action={
                      <Button variant="secondary" size="md" onClick={handleResetFilters}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Clear filters</span>
                      </Button>
                    }
                  />
                ) : (
                  <>
                    <MedicineStockTable
                      records={pageRecords}
                      isHospitalPharmacy={Boolean(pharmacy.isHospitalPharmacy)}
                      showMrp={showMrp}
                      showHospitalPrices={showHospitalPrices}
                      showStockStatus={showStockStatus}
                      showQuantities={showQuantities}
                      showBrandName={showBrandName}
                      showGenericName={showGenericName}
                      showManufacturer={showManufacturer}
                      showLastStockUpdate={showLastStockUpdate}
                      sortField={sortField}
                      sortDirection={sortDirection}
                      onToggleSort={handleToggleSort}
                    />

                    <StockPagination
                      currentPage={safePage}
                      totalPages={totalPages}
                      pageSize={pageSize}
                      totalItems={filteredAndSorted.length}
                      totalPublishedRecords={publishedStock.length}
                      startIndex={startIndex}
                      endIndex={endIndex}
                      onPageChange={setCurrentPage}
                      onPageSizeChange={(size) => {
                        setPageSize(size);
                        setCurrentPage(1);
                      }}
                    />
                  </>
                )}
              </>
            )}

            {/* Subtle, compact public disclosure notice (hidden on mobile) */}
            <div className="hidden sm:flex items-start gap-2.5 rounded-2xl border border-border bg-white/80 px-4 py-3 text-[12px] text-muted">
              <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="font-semibold text-ink/90">Public disclosure note:</strong>{" "}
                Only published stock records are displayed. Exact quantities are shown only
                when enabled as an optional display setting. Private expiry dates, batch
                numbers, supplier details, and purchase costs (for retail pharmacies) are
                not exposed. Availability may change—please confirm directly with the
                pharmacy before visiting.
                {pharmacy.isDemoData ? " Currently displaying sample demo data." : ""}
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer pharmacy={pharmacy} navItems={navItems} homeHref={homeHref} />
    </div>
  );
}
