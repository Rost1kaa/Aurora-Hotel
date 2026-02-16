"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Menu, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/shared";
import { cn } from "@/lib/utils";

type NavbarProps = {
  locale: Locale;
};

export function Navbar({ locale }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const labels = useMemo(() => getMessages(locale).navbar, [locale]);

  useEffect(() => {
    function handleScroll() {
      setHasScrolled(window.scrollY > 8);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handleResize() {
      if (window.innerWidth >= 1024) {
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isMenuOpen]);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((current) => !current);
  }, []);

  return (
    <header
      className={cn(
        "fixed left-0 right-0 top-0 z-50 border-b border-[#EAEAEA] bg-white/80 backdrop-blur",
        hasScrolled ? "shadow-sm" : undefined,
      )}
    >
      <Container className="flex h-20 items-center justify-between gap-3">
        <Link href="/" className="text-lg font-semibold tracking-[0.08em] text-brand-black">
          HOTEL <span className="text-primary-red">AURORA</span>
        </Link>
        <div className="hidden items-center gap-5 lg:flex">
          <LanguageSwitcher locale={locale} />
          <nav className="flex items-center gap-8">
            {labels.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-brand-black transition hover:text-primary-red"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button href="/booking" className="ml-1">
            {labels.cta}
          </Button>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher locale={locale} compact />
          <button
            type="button"
            onClick={toggleMenu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-gray text-brand-black transition hover:border-primary-red hover:text-primary-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
            aria-label={isMenuOpen ? labels.closeMenu : labels.openMenu}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>
      <MobileMenu
        isOpen={isMenuOpen}
        navItems={labels.navItems}
        locale={locale}
        menuTitle={labels.menuTitle}
        ctaLabel={labels.cta}
        closeLabel={labels.closeMenu}
        onClose={closeMenu}
      />
    </header>
  );
}
