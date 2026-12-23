import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PharmacySite } from "@/components/pharmacy-site";
import { getAllPharmacySlugs, resolvePharmacyBySlug } from "@/lib/pharmacy-resolver";

export function generateStaticParams() {
  return getAllPharmacySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pharmacy = resolvePharmacyBySlug(slug);

  if (!pharmacy) {
    return { title: "Pharmacy Not Found | PharmaComply" };
  }

  return {
    title: `${pharmacy.name} | Public Pharmacy Information`,
    description: pharmacy.description,
  };
}

export default async function PharmacyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pharmacy = resolvePharmacyBySlug(slug);

  if (!pharmacy) {
    notFound();
  }

  return <PharmacySite pharmacy={pharmacy} />;
}
