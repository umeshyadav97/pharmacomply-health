"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Phone, Pill } from "lucide-react";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { NavItem } from "@/lib/navigation";
import { MobileNavigation } from "@/components/layout/MobileNavigation";

type HeaderProps = {
  pharmacyName: string;
  logoUrl?: string;
  phone: string;
  navItems: NavItem[];
  homeHref?: string;
};

export function Header({
  pharmacyName,
  logoUrl,
  phone,
  navItems,
  homeHref = "#overview",
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("#overview");

  const hasRouteActive = navItems.some((item) => item.isActive);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (hasRouteActive) return;

    const sectionIds = navItems
      .filter((item) => item.href.startsWith("#"))
      .map((item) => item.href.slice(1));

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveHash(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.4, 0.7] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [navItems, hasRouteActive]);

  const isNavItemActive = (item: NavItem) => {
    if (item.isActive) return true;
    if (!hasRouteActive && item.href.startsWith("#")) {
      return activeHash === item.href;
    }
    return false;
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 border-b ${
          scrolled
            ? "bg-white/95 backdrop-blur-md border-border shadow-[0_6px_24px_-18px_rgba(7,91,70,0.28)]"
            : "bg-white border-transparent"
        }`}
      >
        <div className="page-container min-h-[68px] md:min-h-[78px] flex items-center justify-between gap-3 md:gap-6 py-2">
          {/* Brand lockup */}
          <Link
            href={homeHref}
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 max-w-[68%] sm:max-w-[55%] lg:max-w-[290px] group"
            aria-label={`${pharmacyName} home`}
          >
            <span className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary text-white shadow-[0_6px_16px_-6px_rgba(7,91,70,0.5)] transition-transform duration-200 group-hover:scale-105">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={`${pharmacyName} logo`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Pill className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0 flex flex-col">
              <span className="truncate text-[15px] sm:text-[16px] font-bold text-ink leading-tight">
                {pharmacyName}
              </span>
              <span className="truncate text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted mt-0.5">
                Public Pharmacy Profile
              </span>
            </span>
          </Link>

          {/* Desktop Navigation Pill Bar */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-1 rounded-full bg-surface border border-border px-2 py-1.5"
          >
            {navItems.map((item) => {
              const active = isNavItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                    active
                      ? "bg-primary text-white shadow-sm"
                      : "text-ink/80 hover:bg-white hover:text-primary-dark hover:shadow-sm"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Compact Laptop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex xl:hidden items-center gap-0.5 rounded-full bg-surface border border-border px-1.5 py-1"
          >
            {navItems.map((item) => {
              const active = isNavItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-2.5 py-1.5 text-[12.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                    active
                      ? "bg-primary text-white shadow-sm"
                      : "text-ink/80 hover:bg-white hover:text-primary-dark"
                  }`}
                >
                  {item.compactLabel ?? item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={formatTelHref(phone)}
              className="hidden md:inline-flex items-center gap-2 min-h-[42px] rounded-full bg-primary px-4 lg:px-5 py-2 text-[13px] font-semibold text-white whitespace-nowrap shadow-[0_8px_18px_-8px_rgba(7,91,70,0.5)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.98]"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Contact Pharmacy</span>
            </a>

            <a
              href={formatTelHref(phone)}
              aria-label={`Call ${pharmacyName}`}
              className="md:hidden flex h-11 w-11 items-center justify-center rounded-full bg-mint text-primary-dark border border-primary/20 transition-colors hover:bg-primary hover:text-white"
            >
              <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
              className="lg:hidden flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-ink transition-colors hover:bg-mint-surface hover:text-primary-dark"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        pharmacyName={pharmacyName}
        logoUrl={logoUrl}
        phone={phone}
        navItems={navItems}
      />
    </>
  );
}
