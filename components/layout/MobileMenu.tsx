"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import type { Locale } from "@/lib/i18n/shared";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
};

type MobileMenuProps = {
  isOpen: boolean;
  navItems: NavItem[];
  locale: Locale;
  menuTitle: string;
  ctaLabel: string;
  closeLabel: string;
  onClose: () => void;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function MobileMenu({ isOpen, navItems, locale, menuTitle, ctaLabel, closeLabel, onClose }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    document.body.style.overflow = "hidden";

    const rafId = window.requestAnimationFrame(() => {
      firstLinkRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const panel = panelRef.current;
      if (!panel) {
        return;
      }

      const focusableElements = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => !element.hasAttribute("disabled"),
      );

      if (!focusableElements.length) {
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <div className={cn("fixed inset-0 z-50 lg:hidden", isOpen ? "pointer-events-auto" : "pointer-events-none")}>
      <button
        type="button"
        onClick={onClose}
        aria-hidden={!isOpen}
        tabIndex={isOpen ? 0 : -1}
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ease-out",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        )}
      />

      <div className="fixed left-0 right-0 top-20 z-50 overflow-hidden">
        <aside
          id="mobile-menu"
          ref={panelRef}
          aria-hidden={!isOpen}
          className={cn(
            "w-full max-h-[calc(100dvh-5rem)] overflow-y-auto overflow-x-hidden border-b border-border-gray bg-white px-5 pb-6 pt-5 shadow-[0_10px_30px_rgba(17,17,17,0.12)] transition duration-300 ease-out",
            isOpen
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "-translate-y-4 opacity-0 pointer-events-none",
          )}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/45">{menuTitle}</p>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-gray text-brand-black transition hover:border-primary-red hover:text-primary-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-4">
            <LanguageSwitcher locale={locale} compact onSelect={onClose} />
          </div>

          <nav className="mt-4 space-y-1">
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                ref={index === 0 ? firstLinkRef : undefined}
                href={item.href}
                onClick={onClose}
                className="block rounded-xl px-3 py-3 text-base font-medium text-brand-black transition hover:bg-neutral-bg hover:text-primary-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6">
            <Link
              href="/booking"
              onClick={onClose}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary-red px-5 text-sm font-medium text-white transition hover:bg-[#a60f1a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
            >
              {ctaLabel}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
