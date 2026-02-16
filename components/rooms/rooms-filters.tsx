"use client";

import { RotateCcw } from "lucide-react";
import { useMemo, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/shared";
import { cn } from "@/lib/utils";

type RoomsFiltersProps = {
  locale: Locale;
  availableBadges: string[];
};

const badgeLabelsByLocale: Record<Locale, Record<string, string>> = {
  ka: {
    New: "ახალი",
    Discount: "ფასდაკლება",
    Popular: "პოპულარული",
    "Sea View": "ზღვის ხედი",
    "City View": "ქალაქის ხედი",
    "Garden View": "ბაღის ხედი",
    Family: "საოჯახო",
    Business: "ბიზნეს",
    "Limited Offer": "შეზღუდული შეთავაზება",
  },
  en: {},
};

function normalizeBadgeSelection(raw: string[]): string[] {
  return Array.from(
    new Set(
      raw
        .flatMap((item) => item.split(","))
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function getBadgeLabel(locale: Locale, badge: string): string {
  return badgeLabelsByLocale[locale][badge] ?? badge;
}

export function RoomsFilters({ locale, availableBadges }: RoomsFiltersProps) {
  const copy = getMessages(locale).roomsFilters;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activePrice = searchParams.get("price") ?? "all";
  const activeGuests = searchParams.get("guests") ?? "all";
  const activeView = searchParams.get("view") ?? "All";
  const activeBadges = useMemo(() => normalizeBadgeSelection(searchParams.getAll("badge")), [searchParams]);

  const badgeOptions = useMemo(() => {
    const dynamic = normalizeBadgeSelection([...availableBadges, ...activeBadges]);
    return dynamic.sort((a, b) => a.localeCompare(b));
  }, [availableBadges, activeBadges]);

  function pushWithParams(params: URLSearchParams) {
    params.delete("page");
    const query = params.toString();

    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (!value || value === "all" || value === "All") {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    pushWithParams(params);
  }

  function updateBadges(nextBadges: string[]) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("badge");

    nextBadges.forEach((badge) => {
      params.append("badge", badge);
    });

    pushWithParams(params);
  }

  function toggleBadge(badge: string) {
    const hasBadge = activeBadges.includes(badge);
    const nextBadges = hasBadge ? activeBadges.filter((item) => item !== badge) : [...activeBadges, badge];

    updateBadges(nextBadges);
  }

  return (
    <div className="space-y-5 rounded-2xl border border-border-gray bg-white p-5 md:p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-black/55">
            {copy.priceRange}
          </label>
          <Select value={activePrice} onChange={(event) => updateParam("price", event.target.value)}>
            <option value="all">{copy.allPrices}</option>
            <option value="0-250">{copy.upTo250}</option>
            <option value="251-400">{copy.between251to400}</option>
            <option value="401-1000">{copy.over401}</option>
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-black/55">
            {copy.guests}
          </label>
          <Select value={activeGuests} onChange={(event) => updateParam("guests", event.target.value)}>
            <option value="all">{copy.any}</option>
            <option value="1">{copy.guest1}</option>
            <option value="2">{copy.guest2}</option>
            <option value="3">{copy.guest3}</option>
            <option value="4">{copy.guest4}</option>
          </Select>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-black/55">{copy.badges}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateBadges([])}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-wide transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-sm",
              activeBadges.length === 0
                ? "border-primary-red bg-primary-red text-white"
                : "border-border-gray bg-white text-brand-black hover:border-primary-red hover:text-primary-red",
            )}
          >
            {copy.badgesAny}
          </button>
          {badgeOptions.map((badge) => {
            const isActive = activeBadges.includes(badge);

            return (
              <button
                key={badge}
                type="button"
                onClick={() => toggleBadge(badge)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-wide transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-sm",
                  isActive
                    ? "border-primary-red bg-primary-red text-white"
                    : "border-border-gray bg-white text-brand-black hover:border-primary-red hover:text-primary-red",
                )}
              >
                {getBadgeLabel(locale, badge)}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-black/55">{copy.viewType}</p>
        <div className="flex flex-wrap gap-2">
          {copy.views.map((view) => (
            <button
              key={view.value}
              type="button"
              onClick={() => updateParam("view", view.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-wide transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-sm",
                activeView === view.value
                  ? "border-primary-red bg-primary-red text-white"
                  : "border-border-gray bg-white text-brand-black hover:border-primary-red hover:text-primary-red",
              )}
            >
              {view.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-1">
        <Button
          variant="secondary"
          className="group relative h-12 w-full overflow-hidden rounded-2xl border-primary-red/25 bg-primary-red/5 text-brand-black shadow-[0_10px_24px_rgba(193,18,31,0.12)] hover:-translate-y-0.5 hover:border-primary-red hover:shadow-[0_14px_28px_rgba(193,18,31,0.2)]"
          onClick={() => {
            startTransition(() => {
              router.push(pathname, { scroll: false });
            });
          }}
        >
          <span className="absolute inset-0 bg-primary-red opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100" aria-hidden="true" />
          <span className="relative z-[1] inline-flex items-center">
            <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-primary-red shadow-sm transition-transform duration-300 ease-out group-hover:rotate-12">
              <RotateCcw className="h-4 w-4" />
            </span>
            <span className="font-semibold tracking-wide transition-colors duration-300 ease-out group-hover:text-white">
              {copy.reset}
            </span>
          </span>
        </Button>
      </div>

      {isPending ? <div className="h-2 w-full animate-pulse rounded-full bg-neutral-bg" aria-hidden="true" /> : null}
    </div>
  );
}
