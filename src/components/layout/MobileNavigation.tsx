"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ChevronRight, Phone, ShieldCheck, X } from "lucide-react";
import { formatTelHref } from "@/lib/pharmacy-resolver";
import type { NavItem } from "@/lib/navigation";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";

type MobileNavigationProps = {
  isOpen: boolean;
  onClose: () => void;
  pharmacyName: string;
  logoUrl?: string;
  phone: string;
  navItems: NavItem[];
};

export function MobileNavigation({
  isOpen,
  onClose,
  pharmacyName,
  logoUrl,
  phone,
  navItems,
}: MobileNavigationProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const hasPublicPhone = phone.trim().length > 0;

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-200 ${
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0d241c]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside
        id="mobile-navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`absolute right-0 top-0 bottom-0 flex w-[min(340px,88vw)] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl">
              <ImageWithFallback
                src={logoUrl}
                alt={`${pharmacyName} logo`}
                width={36}
                height={36}
                loading="eager"
                className="h-full w-full object-cover"
                fallback={
                  <Image
                    src="/images/pharmacomply-logo.png"
                    alt="PharmaComply logo"
                    width={36}
                    height={36}
                    className="h-full w-full object-contain"
                  />
                }
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-bold text-ink">{pharmacyName}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
                Navigation
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink hover:bg-mint hover:text-primary-dark transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-5" aria-label="Mobile menu links">
          <ul className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={item.isActive ? "page" : undefined}
                  className={`flex min-h-[48px] items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-semibold transition-colors ${
                    item.isActive
                      ? "bg-mint text-primary-dark"
                      : "text-ink hover:bg-mint-surface hover:text-primary-dark"
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl bg-mint-surface border border-primary/15 p-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
              <p className="text-[12.5px] leading-relaxed text-muted">
                Public pharmacy disclosure portal. Confirm current availability directly with the
                pharmacy before visiting.
              </p>
            </div>
          </div>
        </nav>

        {/* Bottom CTA */}
        {hasPublicPhone ? (
          <div className="border-t border-border p-4 bg-surface/60">
            <a
              href={formatTelHref(phone)}
              onClick={onClose}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[14.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(7,91,70,0.45)] hover:bg-primary-dark transition-colors"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Call {phone}</span>
            </a>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
