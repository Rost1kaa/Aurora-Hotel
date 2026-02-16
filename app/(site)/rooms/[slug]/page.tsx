import { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { BedDouble, CheckCircle2, Ruler, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { RoomGallery } from "@/components/rooms/room-gallery";
import { getRoomBySlug, getRooms } from "@/lib/data/repository";
import { getMessages } from "@/lib/i18n/messages";
import { getLocalizedRoomContent } from "@/lib/i18n/room-content";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const revalidate = 3600;

type RoomDetailProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const rooms = await getRooms();
  return rooms.map((room) => ({ slug: room.slug }));
}

export async function generateMetadata({ params }: RoomDetailProps): Promise<Metadata> {
  const locale = await getRequestLocale();
  const { slug } = await params;
  const room = await getRoomBySlug(slug);

  if (!room) {
    return {
      title: "Room Not Found",
    };
  }
  const localizedRoom = getLocalizedRoomContent(room, locale);
  const ogDescription =
    localizedRoom.description.length > 160
      ? `${localizedRoom.description.slice(0, 157).trimEnd()}...`
      : localizedRoom.description;

  return {
    title: localizedRoom.name,
    description: localizedRoom.description,
    openGraph: {
      title: `${localizedRoom.name} | Hotel AURORA`,
      description: ogDescription,
      images: [
        {
          url: room.images[0],
          width: 1600,
          height: 900,
          alt: localizedRoom.name,
        },
      ],
    },
  };
}

export default async function RoomDetailPage({ params }: RoomDetailProps) {
  const locale = await getRequestLocale();
  const { slug } = await params;
  const room = await getRoomBySlug(slug);

  if (!room) {
    notFound();
  }

  const copy = getMessages(locale).roomDetail;
  const localizedRoom = getLocalizedRoomContent(room, locale);

  const roomSchema = {
    "@context": "https://schema.org",
    "@type": "Room",
    name: localizedRoom.name,
    description: localizedRoom.description,
    occupancy: {
      "@type": "QuantitativeValue",
      value: room.capacity,
      unitText: "guests",
    },
    bed: room.bedType,
    floorSize: {
      "@type": "QuantitativeValue",
      value: room.sizeSqm,
      unitCode: "MTK",
    },
    amenityFeature: room.amenities.map((item) => ({
      "@type": "LocationFeatureSpecification",
      name: item,
      value: true,
    })),
    image: room.images,
    isPartOf: {
      "@type": "Hotel",
      name: "Hotel AURORA",
    },
  };

  return (
    <div className="pb-20 pt-10 md:pt-14">
      <Container>
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {room.badges.map((badge) => (
            <Badge key={badge}>{badge}</Badge>
          ))}
        </div>
        <div className="grid gap-8 lg:grid-cols-[1.8fr_1fr]">
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-brand-black">{localizedRoom.name}</h1>
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-black/70">{localizedRoom.description}</p>
            </div>

            <RoomGallery locale={locale} images={room.images} title={localizedRoom.name} />

            <div className="grid gap-4 rounded-2xl border border-border-gray bg-white p-6 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-primary-red" />
                <p className="text-sm text-black/75">{copy.upToGuests(room.capacity)}</p>
              </div>
              <div className="flex items-center gap-3">
                <Ruler className="h-5 w-5 text-primary-red" />
                <p className="text-sm text-black/75">{room.sizeSqm} m2</p>
              </div>
              <div className="flex items-center gap-3">
                <BedDouble className="h-5 w-5 text-primary-red" />
                <p className="text-sm text-black/75">{room.bedType}</p>
              </div>
            </div>

            <section>
              <h2 className="text-2xl font-semibold tracking-tight text-brand-black">{copy.highlights}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {room.highlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="flex items-center gap-3 rounded-xl border border-border-gray bg-white px-4 py-3"
                  >
                    <CheckCircle2 className="h-4 w-4 text-primary-red" />
                    <p className="text-sm text-black/75">{highlight}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tight text-brand-black">{copy.amenities}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {room.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="rounded-xl border border-border-gray bg-white px-4 py-3 text-sm text-black/75"
                  >
                    {amenity}
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-28 lg:h-fit">
            <div className="rounded-2xl border border-border-gray bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/50">{copy.rate}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-brand-black">₾{room.pricePerNight}</p>
              <p className="text-sm text-black/60">{copy.perNight}</p>
              <div className="mt-6 space-y-3">
                <Button href={`/booking?room=${room.slug}`} className="w-full">
                  {copy.bookRoom}
                </Button>
                <Button href="/contact" variant="secondary" className="w-full">
                  {copy.askQuestion}
                </Button>
              </div>
              <p className="mt-4 text-xs text-black/50">{copy.cancellation}</p>
            </div>
          </aside>
        </div>
      </Container>
      <Script id="room-json-ld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(roomSchema) }} />
    </div>
  );
}
