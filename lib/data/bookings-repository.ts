import { Booking, BookingStatus } from "@/lib/data/types";
import {
  createBooking as createMockBooking,
  deleteBooking as deleteMockBooking,
  getBookings as getMockBookings,
  updateBooking as updateMockBooking,
} from "@/lib/data/bookingsStore";

function isDatabaseEnabled() {
  return Boolean(process.env.DATABASE_URL);
}

export async function getBookingsData(): Promise<Booking[]> {
  if (!isDatabaseEnabled()) {
    return getMockBookings();
  }

  try {
    const { getBookingsFromDb } = await import("@/lib/data/db-adapter");
    return await getBookingsFromDb();
  } catch {
    return getMockBookings();
  }
}

export async function createBookingData(booking: Booking): Promise<Booking> {
  if (!isDatabaseEnabled()) {
    return createMockBooking(booking);
  }

  try {
    const { createBookingInDb } = await import("@/lib/data/db-adapter");
    return await createBookingInDb(booking);
  } catch {
    return createMockBooking(booking);
  }
}

export async function updateBookingData(
  id: string,
  patch: Partial<Pick<Booking, "status" | "contacted">>,
): Promise<Booking | null> {
  const normalizedPatch: Partial<Pick<Booking, "status" | "contacted">> = {};

  if (patch.status !== undefined) {
    normalizedPatch.status = patch.status as BookingStatus;
  }

  if (patch.contacted !== undefined) {
    normalizedPatch.contacted = patch.contacted;
  }

  if (!isDatabaseEnabled()) {
    return updateMockBooking(id, normalizedPatch);
  }

  try {
    const { updateBookingInDb } = await import("@/lib/data/db-adapter");
    return await updateBookingInDb(id, normalizedPatch);
  } catch {
    return updateMockBooking(id, normalizedPatch);
  }
}

export async function deleteBookingData(id: string): Promise<boolean> {
  if (!isDatabaseEnabled()) {
    return deleteMockBooking(id);
  }

  try {
    const { deleteBookingInDb } = await import("@/lib/data/db-adapter");
    return await deleteBookingInDb(id);
  } catch {
    return deleteMockBooking(id);
  }
}

