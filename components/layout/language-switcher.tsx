"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE_NAME, type Locale } from "@/lib/i18n/shared";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  locale: Locale;
  compact?: boolean;
  onSelect?: () => void;
};

const options: Array<{ value: Locale; label: string; icon: string }> = [
  { value: "ka", label: "KA", icon: "🇬🇪" },
  { value: "en", label: "EN", icon: "🇬🇧" },
];

export function LanguageSwitcher({ locale, compact = false, onSelect }: LanguageSwitcherProps) {
  const router = useRouter();

  function setLocale(nextLocale: Locale) {
    if (nextLocale === locale) {
      return;
    }

    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
    onSelect?.();
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-border-gray bg-white p-1",
        compact ? "h-10" : "h-11",
      )}
      role="group"
      aria-label="Language switcher"
    >
      <span className="inline-flex h-8 w-8 items-center justify-center text-black/55" aria-hidden="true">
        <Languages className="h-4 w-4" />
      </span>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setLocale(option.value)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2",
            locale === option.value
              ? "bg-primary-red text-white"
              : "text-brand-black hover:bg-neutral-bg",
          )}
          aria-pressed={locale === option.value}
        >
          <span aria-hidden="true">{option.icon}</span>
          {option.label}
        </button>
      ))}
    </div>
  );
}
