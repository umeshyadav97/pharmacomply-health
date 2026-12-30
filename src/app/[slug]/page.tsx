import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PharmacySite } from "@/components/pharmacy-site";
import {
  getPharmacyCanonicalUrl,
  getPublicPharmacyBySlug,
} from "@/lib/supabase/pharmacy-repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pharmacy = await getPublicPharmacyBySlug(slug);

  if (!pharmacy) {
    return { title: "Pharmacy Not Found | PharmaComply" };
  }

  return {
    title: `${pharmacy.name} | Public Pharmacy Information`,
    description: pharmacy.description,
    alternates: {
      canonical: getPharmacyCanonicalUrl(pharmacy),
    },
  };
}

export default async function PharmacyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pharmacy = await getPublicPharmacyBySlug(slug);

  if (!pharmacy) {
    notFound();
  }

  return <PharmacySite pharmacy={pharmacy} />;
}
