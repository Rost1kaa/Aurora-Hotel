import { Booking } from "@/lib/data/types";

const bookingStore: Booking[] = [
  {
    id: "BK-10021",
    roomSlug: "deluxe-sea-room",
    fullName: "Mia Thornton",
    email: "mia.thornton@example.com",
    phone: "+1-212-555-0112",
    checkIn: "2026-03-14",
    checkOut: "2026-03-18",
    guests: 2,
    notes: "Late arrival around 10 PM",
    contacted: true,
    createdAt: "2026-02-12T09:24:00.000Z",
    status: "confirmed",
  },
  {
    id: "BK-10022",
    roomSlug: "aurora-signature-suite",
    fullName: "Noah Bennett",
    email: "noah.bennett@example.com",
    phone: "+1-212-555-0147",
    checkIn: "2026-04-02",
    checkOut: "2026-04-05",
    guests: 3,
    contacted: false,
    createdAt: "2026-02-13T13:04:00.000Z",
    status: "pending",
  },
];

export function getBookings(): Booking[] {
  return [...bookingStore].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function createBooking(booking: Booking) {
  bookingStore.unshift(booking);
  return booking;
}

export function updateBooking(
  id: string,
  patch: Partial<Pick<Booking, "status" | "contacted">>,
): Booking | null {
  const index = bookingStore.findIndex((booking) => booking.id === id);

  if (index === -1) {
    return null;
  }

  const current = bookingStore[index];
  const nextStatus = patch.status ?? current.status;
  const nextContacted =
    patch.contacted ?? (patch.status && patch.status !== "pending" ? true : current.contacted);

  const updated: Booking = {
    ...current,
    status: nextStatus,
    contacted: nextContacted,
  };

  bookingStore[index] = updated;
  return updated;
}

export function deleteBooking(id: string): boolean {
  const index = bookingStore.findIndex((booking) => booking.id === id);

  if (index === -1) {
    return false;
  }

  bookingStore.splice(index, 1);
  return true;
}
