import { Room } from "@/lib/data/types";
import { serializeLocalizedText } from "@/lib/i18n/room-content";
import {
  createRoomInStore,
  deleteRoomFromStore,
  getRoomBySlugFromStore,
  getRoomsFromStore,
  updateRoomInStore,
} from "@/lib/data/roomsStore";

export type RoomFilters = {
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  viewType?: string;
};

export type CreateRoomInput = {
  name: string;
  nameKa?: string;
  nameEn?: string;
  slug: string;
  pricePerNight: number;
  capacity: number;
  viewType: Room["viewType"];
  shortDescription?: string;
  shortDescriptionKa?: string;
  shortDescriptionEn?: string;
  description?: string;
  descriptionKa?: string;
  descriptionEn?: string;
  sizeSqm?: number;
  bedType?: string;
  badges?: Room["badges"];
  featured?: boolean;
  highlights?: string[];
  amenities?: string[];
  images?: string[];
};

export type UpdateRoomInput = Partial<CreateRoomInput>;

function isDatabaseEnabled() {
  return Boolean(process.env.DATABASE_URL);
}

function isProduction() {
  return process.env.NODE_ENV === "production";
}

const ROOM_STORAGE_UNAVAILABLE_CODE = "ROOM_STORAGE_UNAVAILABLE";
const ROOM_STORAGE_UNAVAILABLE_MESSAGE =
  "Persistent room storage is not configured. Set DATABASE_URL in production.";

function createRoomStorageUnavailableError(): Error {
  const error = new Error(ROOM_STORAGE_UNAVAILABLE_MESSAGE) as Error & { code?: string };
  error.code = ROOM_STORAGE_UNAVAILABLE_CODE;
  return error;
}

export function isRoomStorageUnavailableError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: string }).code === ROOM_STORAGE_UNAVAILABLE_CODE,
  );
}

function uniqueList(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

function getRoomsFromMock(filters?: RoomFilters): Room[] {
  let collection = getRoomsFromStore();
  const minPrice = filters?.minPrice;
  const maxPrice = filters?.maxPrice;
  const guests = filters?.guests;
  const viewType = filters?.viewType;

  if (minPrice !== undefined) {
    collection = collection.filter((room) => room.pricePerNight >= minPrice);
  }

  if (maxPrice !== undefined) {
    collection = collection.filter((room) => room.pricePerNight <= maxPrice);
  }

  if (guests !== undefined) {
    collection = collection.filter((room) => room.capacity >= guests);
  }

  if (viewType) {
    collection = collection.filter((room) => room.viewType === viewType);
  }

  return collection;
}

export async function getRooms(filters?: RoomFilters): Promise<Room[]> {
  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      return [];
    }

    return getRoomsFromMock(filters);
  }

  try {
    const { getRoomsFromDb } = await import("@/lib/data/db-adapter");
    return await getRoomsFromDb(filters);
  } catch (error) {
    if (isProduction()) {
      console.error("Failed to read rooms from database in production.", error);
      return [];
    }

    return getRoomsFromMock(filters);
  }
}

export async function getRoomBySlug(slug: string): Promise<Room | null> {
  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      return null;
    }

    return getRoomBySlugFromStore(slug);
  }

  try {
    const { getRoomBySlugFromDb } = await import("@/lib/data/db-adapter");
    return await getRoomBySlugFromDb(slug);
  } catch (error) {
    if (isProduction()) {
      console.error("Failed to read room from database in production.", error);
      return null;
    }

    return getRoomBySlugFromStore(slug);
  }
}

function normalizeCreateInput(input: CreateRoomInput): Omit<Room, "id"> {
  const name = serializeLocalizedText({
    ka: input.nameKa,
    en: input.nameEn,
    fallback: input.name.trim(),
  });
  const slug = input.slug.trim();
  const shortDescription = serializeLocalizedText({
    ka: input.shortDescriptionKa,
    en: input.shortDescriptionEn,
    fallback: input.shortDescription?.trim() || "New admin-created room",
  });
  const description = serializeLocalizedText({
    ka: input.descriptionKa,
    en: input.descriptionEn,
    fallback: input.description?.trim() || "Detailed room description pending.",
  });

  return {
    name,
    slug,
    shortDescription,
    description,
    pricePerNight: Math.round(input.pricePerNight),
    capacity: Math.round(input.capacity),
    viewType: input.viewType,
    sizeSqm: input.sizeSqm ?? 30,
    bedType: input.bedType?.trim() || "Queen Bed",
    badges: uniqueList(input.badges ?? ["New"]),
    featured: input.featured ?? false,
    highlights: input.highlights?.length ? uniqueList(input.highlights) : ["Configurable highlight"],
    amenities: input.amenities?.length ? uniqueList(input.amenities) : ["Wi-Fi"],
    images: input.images?.length
      ? uniqueList(input.images)
      : ["https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1600&q=80"],
  };
}

export async function createRoomData(input: CreateRoomInput): Promise<Room> {
  const normalized = normalizeCreateInput(input);

  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      throw createRoomStorageUnavailableError();
    }

    return createRoomInStore(normalized);
  }

  const { createRoomInDb } = await import("@/lib/data/db-adapter");
  return await createRoomInDb(normalized);
}

export async function updateRoomData(id: string, input: UpdateRoomInput): Promise<Room | null> {
  const patch: Partial<Omit<Room, "id">> = {};

  if (input.name !== undefined || input.nameKa !== undefined || input.nameEn !== undefined) {
    patch.name = serializeLocalizedText({
      ka: input.nameKa,
      en: input.nameEn,
      fallback: input.name?.trim(),
    });
  }
  if (input.slug !== undefined) patch.slug = input.slug.trim();
  if (input.pricePerNight !== undefined) patch.pricePerNight = Math.round(input.pricePerNight);
  if (input.capacity !== undefined) patch.capacity = Math.round(input.capacity);
  if (input.viewType !== undefined) patch.viewType = input.viewType;
  if (
    input.shortDescription !== undefined ||
    input.shortDescriptionKa !== undefined ||
    input.shortDescriptionEn !== undefined
  ) {
    patch.shortDescription = serializeLocalizedText({
      ka: input.shortDescriptionKa,
      en: input.shortDescriptionEn,
      fallback: input.shortDescription?.trim(),
    });
  }
  if (input.description !== undefined || input.descriptionKa !== undefined || input.descriptionEn !== undefined) {
    patch.description = serializeLocalizedText({
      ka: input.descriptionKa,
      en: input.descriptionEn,
      fallback: input.description?.trim(),
    });
  }
  if (input.sizeSqm !== undefined) patch.sizeSqm = input.sizeSqm;
  if (input.bedType !== undefined) patch.bedType = input.bedType.trim();
  if (input.badges !== undefined) patch.badges = uniqueList(input.badges);
  if (input.featured !== undefined) patch.featured = input.featured;
  if (input.highlights !== undefined) patch.highlights = uniqueList(input.highlights);
  if (input.amenities !== undefined) patch.amenities = uniqueList(input.amenities);
  if (input.images !== undefined) patch.images = uniqueList(input.images);

  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      throw createRoomStorageUnavailableError();
    }

    return updateRoomInStore(id, patch);
  }

  const { updateRoomInDb } = await import("@/lib/data/db-adapter");
  return await updateRoomInDb(id, patch);
}

export async function deleteRoomData(id: string): Promise<boolean> {
  if (!isDatabaseEnabled()) {
    if (isProduction()) {
      throw createRoomStorageUnavailableError();
    }

    return deleteRoomFromStore(id);
  }

  const { deleteRoomFromDb } = await import("@/lib/data/db-adapter");
  return await deleteRoomFromDb(id);
}

