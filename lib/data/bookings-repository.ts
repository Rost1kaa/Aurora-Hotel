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

function isProduction() {
  return process.env.NODE_ENV === "production";
}

const BOOKING_STORAGE_UNAVAILABLE_CODE = "BOOKING_STORAGE_UNAVAILABLE";
const BOOKING_STORAGE_UNAVAILABLE_MESSAGE =
  "Persistent booking storage is not configured. Set DATABASE_URL in production.";

function createBookingStorageUnavailableError(): Error {
  const error = new Error(BOOKING_STORAGE_UNAVAILABLE_MESSAGE) as Error & { code?: string };
  error.code = BOOKING_STORAGE_UNAVAILABLE_CODE;
  return error;
}

export function isBookingStorageUnavailableError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: string }).code === BOOKING_STORAGE_UNAVAILABLE_CODE,
  );
}

export async function getBookingsData(): Promise<Booking[]> {
  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      return [];
    }

    return getMockBookings();
  }

  try {
    const { getBookingsFromDb } = await import("@/lib/data/db-adapter");
    return await getBookingsFromDb();
  } catch (error) {
    if (isProduction()) {
      console.error("Failed to read bookings from database in production.", error);
      return [];
    }

    return getMockBookings();
  }
}

export async function createBookingData(booking: Booking): Promise<Booking> {
  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      throw createBookingStorageUnavailableError();
    }

    return createMockBooking(booking);
  }

  try {
    const { createBookingInDb } = await import("@/lib/data/db-adapter");
    return await createBookingInDb(booking);
  } catch (error) {
    if (isProduction()) {
      throw error;
    }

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
    if (isProduction()) {
      throw createBookingStorageUnavailableError();
    }

    return updateMockBooking(id, normalizedPatch);
  }

  try {
    const { updateBookingInDb } = await import("@/lib/data/db-adapter");
    return await updateBookingInDb(id, normalizedPatch);
  } catch (error) {
    if (isProduction()) {
      throw error;
    }

    return updateMockBooking(id, normalizedPatch);
  }
}

export async function deleteBookingData(id: string): Promise<boolean> {
  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      throw createBookingStorageUnavailableError();
    }

    return deleteMockBooking(id);
  }

  try {
    const { deleteBookingInDb } = await import("@/lib/data/db-adapter");
    return await deleteBookingInDb(id);
  } catch (error) {
    if (isProduction()) {
      throw error;
    }

    return deleteMockBooking(id);
  }
}

