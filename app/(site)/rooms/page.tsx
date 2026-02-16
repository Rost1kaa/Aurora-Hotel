import { Metadata } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { RoomCard } from "@/components/rooms/room-card";
import { RoomsFilters } from "@/components/rooms/rooms-filters";
import { getRooms } from "@/lib/data/repository";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const metadata: Metadata = {
  title: "Rooms",
  description:
    "Browse premium rooms at Hotel AURORA. Filter by price range, guests, and view type.",
};

type RoomsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type PaginationItem =
  | { type: "page"; value: number }
  | { type: "ellipsis"; key: string };

const PAGE_SIZE = 6;

function normalizeBadgeSelection(rawValue: string | string[] | undefined): string[] {
  const values = Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : [];

  return Array.from(
    new Set(
      values
        .flatMap((item) => item.split(","))
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function buildRoomsUrl(
  page: number,
  filters: {
    price: string;
    guests: string;
    view: string;
    badges: string[];
  },
) {
  const params = new URLSearchParams();

  if (filters.price) params.set("price", filters.price);
  if (filters.guests) params.set("guests", filters.guests);
  if (filters.view) params.set("view", filters.view);

  filters.badges.forEach((badge) => {
    params.append("badge", badge);
  });

  if (page > 1) params.set("page", String(page));

  const query = params.toString();

  return query ? `/rooms?${query}` : "/rooms";
}

function getPaginationItems(totalPages: number, currentPage: number): PaginationItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => ({
      type: "page",
      value: index + 1,
    }));
  }

  const items: PaginationItem[] = [{ type: "page", value: 1 }];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) {
    items.push({ type: "ellipsis", key: "left" });
  }

  for (let page = left; page <= right; page += 1) {
    items.push({ type: "page", value: page });
  }

  if (right < totalPages - 1) {
    items.push({ type: "ellipsis", key: "right" });
  }

  items.push({ type: "page", value: totalPages });

  return items;
}

export default async function RoomsPage({ searchParams }: RoomsPageProps) {
  const locale = await getRequestLocale();
  const copy = getMessages(locale).roomsPage;
  const params = await searchParams;
  const price = typeof params.price === "string" ? params.price : "";
  const guestsRaw = typeof params.guests === "string" ? params.guests : "";
  const viewRaw = typeof params.view === "string" ? params.view : "";
  const pageRaw = typeof params.page === "string" ? params.page : "1";
  const selectedBadges = normalizeBadgeSelection(params.badge);

  let minPrice: number | undefined;
  let maxPrice: number | undefined;

  if (price.includes("-")) {
    const [min, max] = price.split("-").map((value) => Number(value));
    if (!Number.isNaN(min)) minPrice = min;
    if (!Number.isNaN(max)) maxPrice = max;
  }

  const guests = guestsRaw ? Number(guestsRaw) : undefined;
  const requestedPage = Math.max(Number(pageRaw) || 1, 1);
  const viewType = viewRaw && viewRaw !== "All" ? viewRaw : undefined;

  const roomsByPrimaryFilters = await getRooms({
    minPrice,
    maxPrice,
    guests: Number.isFinite(guests) ? guests : undefined,
    viewType,
  });

  const availableBadges = Array.from(
    new Set(roomsByPrimaryFilters.flatMap((room) => room.badges).map((badge) => badge.trim()).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b));

  const selectedBadgeSet = new Set(selectedBadges);
  const filteredRooms = selectedBadgeSet.size
    ? roomsByPrimaryFilters.filter((room) => room.badges.some((badge) => selectedBadgeSet.has(badge)))
    : roomsByPrimaryFilters;

  const totalPages = Math.max(Math.ceil(filteredRooms.length / PAGE_SIZE), 1);
  const currentPage = Math.min(requestedPage, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleRooms = filteredRooms.slice(startIndex, startIndex + PAGE_SIZE);
  const paginationItems = getPaginationItems(totalPages, currentPage);

  const previousLabel = locale === "ka" ? "წინა" : "Prev";
  const nextLabel = locale === "ka" ? "შემდეგი" : "Next";
  const paginationLabel = locale === "ka" ? "გვერდებად გადანაწილება" : "Pagination";

  return (
    <div className="pb-20 pt-10 md:pt-14">
      <Container className="space-y-8">
        <SectionHeading eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />

        <RoomsFilters locale={locale} availableBadges={availableBadges} />

        {visibleRooms.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleRooms.map((room) => (
              <RoomCard key={room.id} locale={locale} room={room} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border-gray bg-white p-10 text-center">
            <p className="text-base text-black/70">{copy.noResults}</p>
          </div>
        )}

        {visibleRooms.length > 0 && totalPages > 1 ? (
          <nav className="flex flex-wrap items-center justify-center gap-2" aria-label={paginationLabel}>
            {currentPage > 1 ? (
              <Link
                href={buildRoomsUrl(currentPage - 1, {
                  price,
                  guests: guestsRaw,
                  view: viewRaw,
                  badges: selectedBadges,
                })}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border-gray px-4 text-sm font-medium text-brand-black transition hover:border-primary-red hover:text-primary-red"
              >
                {previousLabel}
              </Link>
            ) : null}

            {paginationItems.map((item, index) => {
              if (item.type === "ellipsis") {
                return (
                  <span key={`${item.key}-${index}`} className="px-2 text-sm text-black/45" aria-hidden="true">
                    ...
                  </span>
                );
              }

              return (
                <Link
                  key={item.value}
                  href={buildRoomsUrl(item.value, {
                    price,
                    guests: guestsRaw,
                    view: viewRaw,
                    badges: selectedBadges,
                  })}
                  aria-current={item.value === currentPage ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-4 text-sm font-medium transition",
                    item.value === currentPage
                      ? "border-primary-red bg-primary-red text-white"
                      : "border-border-gray text-brand-black hover:border-primary-red hover:text-primary-red",
                  )}
                >
                  {item.value}
                </Link>
              );
            })}

            {currentPage < totalPages ? (
              <Link
                href={buildRoomsUrl(currentPage + 1, {
                  price,
                  guests: guestsRaw,
                  view: viewRaw,
                  badges: selectedBadges,
                })}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border-gray px-4 text-sm font-medium text-brand-black transition hover:border-primary-red hover:text-primary-red"
              >
                {nextLabel}
              </Link>
            ) : null}
          </nav>
        ) : null}

        <div className="text-center">
          <Link href="/booking" className="text-sm font-medium text-primary-red underline-offset-4 hover:underline">
            {copy.helpText}
          </Link>
        </div>
      </Container>
    </div>
  );
}
