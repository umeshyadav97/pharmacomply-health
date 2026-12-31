import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { PharmacySite } from "@/components/pharmacy-site";
import { extractPharmacySubdomain, getRequestHostname } from "@/lib/hostname";
import {
  getPharmacyCanonicalUrl,
  getPublicPharmacyBySubdomain,
} from "@/lib/supabase/pharmacy-repository";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const subdomain = extractPharmacySubdomain(getRequestHostname(headersList));

  if (!subdomain) {
    return {
      title: "PharmaComply | Public Pharmacy Information Portal",
    };
  }

  const pharmacy = await getPublicPharmacyBySubdomain(subdomain);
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

export default async function Home() {
  const headersList = await headers();
  const subdomain = extractPharmacySubdomain(getRequestHostname(headersList));

  if (subdomain) {
    const pharmacy = await getPublicPharmacyBySubdomain(subdomain);
    if (!pharmacy) {
      notFound();
    }
    return <PharmacySite pharmacy={pharmacy} isSubdomainMode />;
  }

  // Root domain, reserved hosts (`www`, `admin`, `api`), localhost, and workers.dev
  // continue using path-based pharmacy routing.
  redirect("/krishna-medical");
}
