import { Metadata } from "next";
import { BookingForm } from "@/components/booking/booking-form";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getRooms } from "@/lib/data/repository";
import { getMessages } from "@/lib/i18n/messages";
import { getLocalizedRoomContent } from "@/lib/i18n/room-content";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const metadata: Metadata = {
  title: "Booking",
  description: "Reserve your room at Hotel AURORA in a few simple steps.",
};

type BookingPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const params = await searchParams;
  const roomParam = typeof params.room === "string" ? params.room : undefined;
  const rooms = await getRooms();

  return (
    <div className="pb-20 pt-10 md:pt-14">
      <Container className="space-y-8">
        <SectionHeading
          eyebrow={messages.bookingPage.eyebrow}
          title={messages.bookingPage.title}
          description={messages.bookingPage.description}
        />
        <BookingForm
          locale={locale}
          rooms={rooms.map((room) => ({ slug: room.slug, name: getLocalizedRoomContent(room, locale).name }))}
          defaultRoom={roomParam}
        />
      </Container>
    </div>
  );
}
