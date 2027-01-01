"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Phone } from "lucide-react";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { NavItem } from "@/lib/navigation";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";

type HeaderProps = {
  pharmacyName: string;
  logoUrl?: string;
  phone: string;
  navItems: NavItem[];
  homeHref?: string;
  variant?: "default" | "hero-floating";
};

function MedicalCrossIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.75 3.5A1.75 1.75 0 0 1 11.5 1.75h1A1.75 1.75 0 0 1 14.25 3.5v6.25h6.25a1.75 1.75 0 0 1 1.75 1.75v1a1.75 1.75 0 0 1-1.75 1.75h-6.25v6.25a1.75 1.75 0 0 1-1.75 1.75h-1a1.75 1.75 0 0 1-1.75-1.75v-6.25H3.5a1.75 1.75 0 0 1-1.75-1.75v-1A1.75 1.75 0 0 1 3.5 9.75h6.25V3.5Z" />
    </svg>
  );
}

export function Header({
  pharmacyName,
  logoUrl,
  phone,
  navItems,
  homeHref = "#overview",
  variant = "default",
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("#overview");

  const hasRouteActive = navItems.some((item) => item.isActive);
  const hasPublicPhone = phone.trim().length > 0;
  void variant;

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
        className={`sticky top-0 z-40 w-full transition-colors duration-200 border-b ${
          scrolled
            ? "bg-white/95 backdrop-blur-md border-border shadow-sm"
            : "bg-white border-transparent"
        }`}
      >
        <div className="page-container min-h-[68px] md:min-h-[78px] flex items-center justify-between gap-3 md:gap-6 py-2">
          {/* Pharmacy identity */}
          <Link
            href={homeHref}
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 max-w-[66%] sm:max-w-[55%] lg:max-w-[290px] group"
            aria-label={`${pharmacyName} home`}
          >
            <span className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mint text-primary border border-primary/15 transition-transform duration-200 group-hover:scale-105">
              <ImageWithFallback
                src={logoUrl}
                alt={`${pharmacyName} logo`}
                width={44}
                height={44}
                loading="eager"
                className="h-full w-full object-cover"
                fallback={<MedicalCrossIcon className="h-[19px] w-[19px]" />}
              />
            </span>
            <span className="min-w-0 flex flex-col">
              <span className="truncate text-[14.5px] sm:text-[15.5px] font-bold text-ink leading-tight">
                {pharmacyName}
              </span>
              <span className="truncate text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] text-muted mt-0.5">
                Public Pharmacy Profile
              </span>
            </span>
          </Link>

          {/* Desktop Navigation Pill Bar */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-1 rounded-full bg-surface border border-border px-1.5 py-1.5"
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
            {hasPublicPhone ? (
              <>
                <a
                  href={formatTelHref(phone)}
                  className="hidden md:inline-flex items-center gap-2 min-h-[42px] rounded-full bg-primary px-4 lg:px-5 py-2 text-[13px] font-semibold text-white whitespace-nowrap shadow-[0_8px_18px_-8px_rgba(7,91,70,0.48)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.98]"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Contact Pharmacy</span>
                </a>

                <a
                  href={formatTelHref(phone)}
                  aria-label={`Call ${pharmacyName}`}
                  className="md:hidden flex h-10 w-10 items-center justify-center rounded-full bg-mint text-primary-dark border border-primary/20 transition-colors hover:bg-primary hover:text-white"
                >
                  <Phone className="h-[17px] w-[17px]" aria-hidden="true" />
                </a>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-ink transition-colors hover:bg-mint-surface hover:text-primary-dark cursor-pointer"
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
