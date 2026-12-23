import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/pharmacy/HeroSection";
import { PharmacyHighlights } from "@/components/pharmacy/PharmacyHighlights";
import { PharmacyDetails } from "@/components/pharmacy/PharmacyDetails";
import { PharmacistProfile } from "@/components/pharmacy/PharmacistProfile";
import { MedicineStockSummaryCTA } from "@/components/pharmacy/MedicineStockSummaryCTA";
import { PharmacyQRCode } from "@/components/pharmacy/PharmacyQRCode";
import { ContactSection } from "@/components/pharmacy/ContactSection";
import { getPharmacyNavItems } from "@/lib/navigation";
import {
  computeStockFreshness,
  getPharmacyThemeStyle,
  getPublishedStockRecords,
  resolvePharmacyTheme,
} from "@/lib/pharmacy-resolver";
import type { Pharmacy } from "@/types/pharmacy";

type PharmacySiteProps = {
  pharmacy: Pharmacy;
};

export function PharmacySite({ pharmacy }: PharmacySiteProps) {
  const theme = resolvePharmacyTheme(pharmacy.theme);
  const themeStyle = getPharmacyThemeStyle(pharmacy);
  const navItems = getPharmacyNavItems(pharmacy.slug, "home");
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

      <AnnouncementBar
        text={pharmacy.websiteSettings.announcementText}
        isDemoData={pharmacy.isDemoData}
      />

      <Header
        pharmacyName={pharmacy.name}
        logoUrl={pharmacy.logoUrl}
        phone={pharmacy.contact.phone}
        navItems={navItems}
        homeHref={`/p/${pharmacy.slug}`}
      />

      <main id="main-content" className="flex-1 w-full">
        <HeroSection
          pharmacy={pharmacy}
          totalPublishedRecords={publishedStock.length}
        />
        <PharmacyHighlights
          pharmacy={pharmacy}
          totalPublishedRecords={publishedStock.length}
        />
        <PharmacyDetails pharmacy={pharmacy} />
        <PharmacistProfile
          pharmacist={pharmacy.pharmacist}
          pharmacyName={pharmacy.name}
        />
        <MedicineStockSummaryCTA
          pharmacy={pharmacy}
          totalPublishedRecords={publishedStock.length}
          freshness={freshness}
        />
        <div className="pt-[var(--section-space)]">
          <PharmacyQRCode
            slug={pharmacy.slug}
            pharmacyName={pharmacy.name}
            shortName={pharmacy.shortName}
            publicBaseUrl={pharmacy.websiteSettings.publicBaseUrl}
            qrDarkColor={theme.primaryDark}
          />
        </div>
        <ContactSection pharmacy={pharmacy} />
      </main>

      <Footer pharmacy={pharmacy} navItems={navItems} homeHref={`/p/${pharmacy.slug}`} />
    </div>
  );
}
