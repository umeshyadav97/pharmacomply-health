import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/pharmacy/HeroSection";
import { PharmacyHighlights } from "@/components/pharmacy/PharmacyHighlights";
import { PharmacyDetails } from "@/components/pharmacy/PharmacyDetails";
import { PharmacistProfile } from "@/components/pharmacy/PharmacistProfile";
import { MedicineStockSummaryCTA } from "@/components/pharmacy/MedicineStockSummaryCTA";
import { ContactSection } from "@/components/pharmacy/ContactSection";
import {
  getPharmacyHomeHref,
  getPharmacyNavItems,
} from "@/lib/navigation";
import {
  computeStockFreshness,
  getPharmacyThemeStyle,
  getPublishedStockRecords,
} from "@/lib/pharmacy-resolver";
import type { Pharmacy } from "@/types/pharmacy";

type PharmacySiteProps = {
  pharmacy: Pharmacy;
  isSubdomainMode?: boolean;
};

export function PharmacySite({
  pharmacy,
  isSubdomainMode = false,
}: PharmacySiteProps) {
  const themeStyle = getPharmacyThemeStyle(pharmacy);
  const navItems = getPharmacyNavItems(pharmacy.slug, "home", isSubdomainMode);
  const homeHref = getPharmacyHomeHref(pharmacy.slug, isSubdomainMode);
  const publishedStock = getPublishedStockRecords(pharmacy);
  const freshness = computeStockFreshness(pharmacy);

  return (
    <div style={themeStyle} className="min-h-screen flex flex-col bg-background text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary-dark focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Header
        pharmacyName={pharmacy.name}
        logoUrl={pharmacy.logoUrl}
        phone={pharmacy.contact.phone}
        navItems={navItems}
        homeHref={homeHref}
      />

      <main id="main-content" className="flex-1 w-full">
        <HeroSection
          pharmacy={pharmacy}
          totalPublishedRecords={publishedStock.length}
          freshness={freshness}
          isSubdomainMode={isSubdomainMode}
        />
        <PharmacyHighlights
          pharmacy={pharmacy}
          totalPublishedRecords={publishedStock.length}
          isSubdomainMode={isSubdomainMode}
        />
        <PharmacyDetails pharmacy={pharmacy} />
        <PharmacistProfile
          pharmacist={pharmacy.pharmacist}
          pharmacists={pharmacy.pharmacists}
          pharmacyName={pharmacy.name}
        />
        <MedicineStockSummaryCTA
          pharmacy={pharmacy}
          totalPublishedRecords={publishedStock.length}
          freshness={freshness}
          isSubdomainMode={isSubdomainMode}
        />
        <ContactSection pharmacy={pharmacy} />
      </main>

      <Footer pharmacy={pharmacy} navItems={navItems} homeHref={homeHref} />
    </div>
  );
}
