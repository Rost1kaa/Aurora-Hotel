import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getMessages } from "@/lib/i18n/messages";
import { getLocalizedRoomContent } from "@/lib/i18n/room-content";
import type { Locale } from "@/lib/i18n/shared";
import { Room } from "@/lib/data/types";

type RoomCardProps = {
  locale: Locale;
  room: Room;
};

export function RoomCard({ locale, room }: RoomCardProps) {
  const copy = getMessages(locale).roomCard;
  const localizedRoom = getLocalizedRoomContent(room, locale);

  return (
    <Link
      href={`/rooms/${room.slug}`}
      className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/40 focus-visible:ring-offset-2"
      aria-label={`${copy.viewRoom}: ${localizedRoom.name}`}
    >
      <Card className="overflow-hidden">
        <div className="relative h-56 w-full overflow-hidden">
          <Image
            src={room.images[0]}
            alt={localizedRoom.name}
            fill
            className="object-cover transition duration-300 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            {room.badges.map((badge) => (
              <Badge key={badge}>{badge}</Badge>
            ))}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-brand-black">{localizedRoom.name}</h3>
            <p className="mt-2 overflow-hidden text-sm leading-relaxed text-black/65 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]">
              {localizedRoom.description}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-border-gray pt-4">
            <p className="text-sm text-black/70">
              {copy.from} <span className="text-lg font-semibold text-brand-black">₾{room.pricePerNight}</span> {copy.perNight}
            </p>
            <span className="inline-flex h-11 items-center justify-center rounded-xl bg-primary-red px-5 text-sm font-semibold text-white transition group-hover:bg-[#a60f1a]">
              {copy.viewRoom}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
