export type NavItem = {
  label: string;
  compactLabel?: string;
  href: string;
  isActive?: boolean;
};

export function getPharmacyBasePath(slug: string, isSubdomainMode = false): string {
  return isSubdomainMode ? "" : `/${slug}`;
}

export function getPharmacyHomeHref(slug: string, isSubdomainMode = false): string {
  return isSubdomainMode ? "/" : `/${slug}`;
}

export function getPharmacyStockHref(slug: string, isSubdomainMode = false): string {
  return isSubdomainMode ? "/medicine-stock" : `/${slug}/medicine-stock`;
}

export function getPharmacyNavItems(
  slug: string,
  activePage: "home" | "medicine-stock" = "home",
  isSubdomainMode = false
): NavItem[] {
  const basePath = getPharmacyBasePath(slug, isSubdomainMode);
  const sectionPrefix = activePage === "home" ? "" : isSubdomainMode ? "/" : basePath;
  const stockHref = getPharmacyStockHref(slug, isSubdomainMode);

  return [
    { label: "Overview", compactLabel: "Overview", href: `${sectionPrefix}#overview` },
    { label: "Pharmacy Details", compactLabel: "Details", href: `${sectionPrefix}#details` },
    {
      label: "Registered Pharmacist",
      compactLabel: "Pharmacist",
      href: `${sectionPrefix}#pharmacist`,
    },
    {
      label: "Medicine Stock",
      compactLabel: "Medicine Stock",
      href: stockHref,
      isActive: activePage === "medicine-stock",
    },
    { label: "Contact", compactLabel: "Contact", href: `${sectionPrefix}#contact` },
  ];
}
