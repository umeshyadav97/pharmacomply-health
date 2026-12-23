export type NavItem = {
  label: string;
  compactLabel?: string;
  href: string;
  isActive?: boolean;
};

export function getPharmacyNavItems(
  slug: string,
  activePage: "home" | "medicine-stock" = "home"
): NavItem[] {
  const basePath = `/p/${slug}`;
  const prefix = activePage === "home" ? "" : basePath;

  return [
    { label: "Overview", compactLabel: "Overview", href: `${prefix}#overview` },
    { label: "Pharmacy Details", compactLabel: "Details", href: `${prefix}#details` },
    {
      label: "Registered Pharmacist",
      compactLabel: "Pharmacist",
      href: `${prefix}#pharmacist`,
    },
    {
      label: "Medicine Stock",
      compactLabel: "Medicine Stock",
      href: `${basePath}/medicine-stock`,
      isActive: activePage === "medicine-stock",
    },
    { label: "Contact", compactLabel: "Contact", href: `${prefix}#contact` },
  ];
}
