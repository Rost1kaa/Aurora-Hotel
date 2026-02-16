import { prisma } from "@/lib/prisma";
import type { Booking, Room } from "@/lib/data/types";
import type { RoomFilters } from "@/lib/data/repository";

const PHONE_NOTE_PREFIX = "Phone: ";
const CONTACTED_NOTE_PREFIX = "Contacted: ";

function splitPhoneAndNotes(notes: string | null): { phone: string; contacted: boolean; notes?: string } {
  if (!notes) {
    return { phone: "", contacted: false };
  }

  const trimmed = notes.trim();

  if (!trimmed.startsWith(PHONE_NOTE_PREFIX)) {
    return {
      phone: "",
      contacted: false,
      notes: trimmed || undefined,
    };
  }

  const lines = trimmed.split("\n");
  const phoneLine = lines[0];
  const phone = phoneLine.slice(PHONE_NOTE_PREFIX.length).trim();
  let cursor = 1;
  let contacted = false;

  const maybeContactedLine = lines[cursor]?.trim();

  if (maybeContactedLine?.toLowerCase().startsWith(CONTACTED_NOTE_PREFIX.toLowerCase())) {
    const rawValue = maybeContactedLine.slice(CONTACTED_NOTE_PREFIX.length).trim().toLowerCase();
    contacted = rawValue === "yes" || rawValue === "true" || rawValue === "1";
    cursor += 1;
  }

  while (cursor < lines.length && lines[cursor].trim() === "") {
    cursor += 1;
  }

  const normalizedNotes = lines.slice(cursor).join("\n").trim();

  return {
    phone,
    contacted,
    notes: normalizedNotes || undefined,
  };
}

function mergePhoneAndNotes(phone: string, contacted: boolean, notes?: string): string {
  const normalizedPhone = phone.trim();
  const normalizedNotes = notes?.trim();
  const contactedValue = contacted ? "yes" : "no";

  if (!normalizedNotes) {
    return `${PHONE_NOTE_PREFIX}${normalizedPhone}\n${CONTACTED_NOTE_PREFIX}${contactedValue}`;
  }

  return `${PHONE_NOTE_PREFIX}${normalizedPhone}\n${CONTACTED_NOTE_PREFIX}${contactedValue}\n\n${normalizedNotes}`;
}

function mapDbRoomToRoom(dbRoom: {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  viewType: string;
  sizeSqm: number;
  bedType: string;
  badges: string[];
  highlights: string[];
  featured: boolean;
  images: Array<{ url: string; position: number }>;
  roomAmenities: Array<{ amenity: { title: string } }>;
}): Room {
  return {
    id: dbRoom.id,
    slug: dbRoom.slug,
    name: dbRoom.name,
    shortDescription: dbRoom.shortDescription,
    description: dbRoom.description,
    pricePerNight: dbRoom.pricePerNight,
    capacity: dbRoom.capacity,
    viewType: dbRoom.viewType as Room["viewType"],
    sizeSqm: dbRoom.sizeSqm,
    bedType: dbRoom.bedType,
    badges: dbRoom.badges as Room["badges"],
    featured: dbRoom.featured,
    highlights: dbRoom.highlights,
    amenities: dbRoom.roomAmenities.map((item) => item.amenity.title),
    images: dbRoom.images.sort((a, b) => a.position - b.position).map((image) => image.url),
  };
}

export async function getRoomsFromDb(filters?: RoomFilters): Promise<Room[]> {
  const rooms = await prisma.room.findMany({
    where: {
      pricePerNight: {
        gte: filters?.minPrice,
        lte: filters?.maxPrice,
      },
      capacity: filters?.guests ? { gte: filters.guests } : undefined,
      viewType: filters?.viewType,
    },
    include: {
      images: {
        select: {
          url: true,
          position: true,
        },
      },
      roomAmenities: {
        include: {
          amenity: {
            select: {
              title: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return rooms.map(mapDbRoomToRoom);
}

export async function getRoomBySlugFromDb(slug: string): Promise<Room | null> {
  const room = await prisma.room.findUnique({
    where: { slug },
    include: {
      images: {
        select: {
          url: true,
          position: true,
        },
      },
      roomAmenities: {
        include: {
          amenity: {
            select: {
              title: true,
            },
          },
        },
      },
    },
  });

  if (!room) {
    return null;
  }

  return mapDbRoomToRoom(room);
}

function normalizeAmenityTitle(title: string): string {
  return title.trim();
}

function defaultAmenityDescription(title: string): string {
  return `${title} amenity`;
}

function isRecordNotFoundError(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "P2025");
}

export async function createRoomInDb(input: Omit<Room, "id">): Promise<Room> {
  const created = await prisma.room.create({
    data: {
      slug: input.slug,
      name: input.name,
      shortDescription: input.shortDescription,
      description: input.description,
      pricePerNight: input.pricePerNight,
      capacity: input.capacity,
      viewType: input.viewType,
      sizeSqm: input.sizeSqm,
      bedType: input.bedType,
      badges: input.badges,
      highlights: input.highlights,
      featured: input.featured,
      images: {
        create: input.images.map((url, index) => ({
          url,
          position: index,
        })),
      },
      roomAmenities: {
        create: input.amenities.map((title) => ({
          amenity: {
            connectOrCreate: {
              where: { title: normalizeAmenityTitle(title) },
              create: {
                title: normalizeAmenityTitle(title),
                description: defaultAmenityDescription(title),
                icon: "Sparkles",
              },
            },
          },
        })),
      },
    },
    include: {
      images: {
        select: {
          url: true,
          position: true,
        },
      },
      roomAmenities: {
        include: {
          amenity: {
            select: {
              title: true,
            },
          },
        },
      },
    },
  });

  return mapDbRoomToRoom(created);
}

export async function updateRoomInDb(
  id: string,
  input: Partial<Omit<Room, "id">>,
): Promise<Room | null> {
  try {
    const updated = await prisma.room.update({
      where: { id },
      data: {
        slug: input.slug,
        name: input.name,
        shortDescription: input.shortDescription,
        description: input.description,
        pricePerNight: input.pricePerNight,
        capacity: input.capacity,
        viewType: input.viewType,
        sizeSqm: input.sizeSqm,
        bedType: input.bedType,
        badges: input.badges,
        highlights: input.highlights,
        featured: input.featured,
        images: input.images
          ? {
              deleteMany: {},
              create: input.images.map((url, index) => ({
                url,
                position: index,
              })),
            }
          : undefined,
        roomAmenities: input.amenities
          ? {
              deleteMany: {},
              create: input.amenities.map((title) => ({
                amenity: {
                  connectOrCreate: {
                    where: { title: normalizeAmenityTitle(title) },
                    create: {
                      title: normalizeAmenityTitle(title),
                      description: defaultAmenityDescription(title),
                      icon: "Sparkles",
                    },
                  },
                },
              })),
            }
          : undefined,
      },
      include: {
        images: {
          select: {
            url: true,
            position: true,
          },
        },
        roomAmenities: {
          include: {
            amenity: {
              select: {
                title: true,
              },
            },
          },
        },
      },
    });

    return mapDbRoomToRoom(updated);
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      return null;
    }

    throw error;
  }
}

export async function deleteRoomFromDb(id: string): Promise<boolean> {
  try {
    await prisma.room.delete({
      where: { id },
    });

    return true;
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      return false;
    }

    throw error;
  }
}

export async function getBookingsFromDb(): Promise<Booking[]> {
  const bookings = await prisma.booking.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      room: {
        select: {
          slug: true,
        },
      },
    },
  });

  return bookings.map((booking) => {
    const normalized = splitPhoneAndNotes(booking.notes);
    const contacted = normalized.contacted || booking.status !== "pending";

    return {
      id: booking.reference,
      roomSlug: booking.room.slug,
      fullName: booking.guestName,
      email: booking.email,
      phone: normalized.phone,
      contacted,
      checkIn: booking.checkIn.toISOString().slice(0, 10),
      checkOut: booking.checkOut.toISOString().slice(0, 10),
      guests: booking.guests,
      notes: normalized.notes,
      createdAt: booking.createdAt.toISOString(),
      status: booking.status as Booking["status"],
    };
  });
}

export async function createBookingInDb(booking: Booking): Promise<Booking> {
  const room = await prisma.room.findUnique({
    where: {
      slug: booking.roomSlug,
    },
    select: {
      id: true,
    },
  });

  if (!room) {
    throw new Error("Room not found");
  }

  const created = await prisma.booking.create({
    data: {
      reference: booking.id,
      roomId: room.id,
      guestName: booking.fullName,
      email: booking.email,
      checkIn: new Date(booking.checkIn),
      checkOut: new Date(booking.checkOut),
      guests: booking.guests,
      notes: mergePhoneAndNotes(booking.phone, booking.contacted, booking.notes),
      status: booking.status,
    },
    include: {
      room: {
        select: {
          slug: true,
        },
      },
    },
  });

  const normalized = splitPhoneAndNotes(created.notes);

  return {
    id: created.reference,
    roomSlug: created.room.slug,
    fullName: created.guestName,
    email: created.email,
    phone: normalized.phone,
    contacted: normalized.contacted,
    checkIn: created.checkIn.toISOString().slice(0, 10),
    checkOut: created.checkOut.toISOString().slice(0, 10),
    guests: created.guests,
    notes: normalized.notes,
    createdAt: created.createdAt.toISOString(),
    status: created.status as Booking["status"],
  };
}

export async function updateBookingInDb(
  id: string,
  input: Partial<Pick<Booking, "status" | "contacted">>,
): Promise<Booking | null> {
  const existing = await prisma.booking.findUnique({
    where: { reference: id },
    include: {
      room: {
        select: {
          slug: true,
        },
      },
    },
  });

  if (!existing) {
    return null;
  }

  const normalized = splitPhoneAndNotes(existing.notes);
  const nextContacted =
    input.contacted ??
    (input.status !== undefined ? input.status !== "pending" : normalized.contacted || existing.status !== "pending");

  const updated = await prisma.booking.update({
    where: { reference: id },
    data: {
      status: input.status,
      notes: mergePhoneAndNotes(normalized.phone, nextContacted, normalized.notes),
    },
    include: {
      room: {
        select: {
          slug: true,
        },
      },
    },
  });

  const updatedNormalized = splitPhoneAndNotes(updated.notes);

  return {
    id: updated.reference,
    roomSlug: updated.room.slug,
    fullName: updated.guestName,
    email: updated.email,
    phone: updatedNormalized.phone,
    contacted: updatedNormalized.contacted,
    checkIn: updated.checkIn.toISOString().slice(0, 10),
    checkOut: updated.checkOut.toISOString().slice(0, 10),
    guests: updated.guests,
    notes: updatedNormalized.notes,
    createdAt: updated.createdAt.toISOString(),
    status: updated.status as Booking["status"],
  };
}

export async function deleteBookingInDb(id: string): Promise<boolean> {
  try {
    await prisma.booking.delete({
      where: { reference: id },
    });

    return true;
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      return false;
    }

    throw error;
  }
}

