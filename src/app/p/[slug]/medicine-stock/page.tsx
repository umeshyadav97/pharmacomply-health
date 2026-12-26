import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MedicineStockPage } from "@/components/medicine-stock/MedicineStockPage";
import {
  computeStockFreshness,
  getPublishedStockRecords,
  hasOptionalMrpDisclosure,
  hasVerifiedHospitalPriceDisclosure,
} from "@/lib/pharmacy-resolver";
import { getPublicPharmacyBySlug } from "@/lib/supabase/pharmacy-repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pharmacy = await getPublicPharmacyBySlug(slug);

  if (!pharmacy) {
    return { title: "Medicine Stock Not Found | PharmaComply" };
  }

  return {
    title: `Medicine Stock Information — ${pharmacy.name} | PharmaComply`,
    description: `View publicly available weekly medicine stock information for ${pharmacy.name} (${pharmacy.contact.city}, ${pharmacy.contact.state}), including availability status and last updated date.`,
  };
}

export default async function PharmacyMedicineStockRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pharmacy = await getPublicPharmacyBySlug(slug);

  if (!pharmacy) {
    notFound();
  }

  const publishedStock = getPublishedStockRecords(pharmacy);
  const freshness = computeStockFreshness(pharmacy);
  const showMrp = hasOptionalMrpDisclosure(pharmacy, publishedStock);
  const showHospitalPrices = hasVerifiedHospitalPriceDisclosure(pharmacy, publishedStock);

  return (
    <MedicineStockPage
      pharmacy={pharmacy}
      publishedStock={publishedStock}
      freshness={freshness}
      showMrp={showMrp}
      showHospitalPrices={showHospitalPrices}
    />
  );
}
