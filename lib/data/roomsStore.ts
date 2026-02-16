import { rooms as mockRooms } from "@/lib/data/mock";
import type { Room } from "@/lib/data/types";

const roomStore: Room[] = mockRooms.map((room) => ({
  ...room,
  badges: [...room.badges],
  highlights: [...room.highlights],
  amenities: [...room.amenities],
  images: [...room.images],
}));

function cloneRoom(room: Room): Room {
  return {
    ...room,
    badges: [...room.badges],
    highlights: [...room.highlights],
    amenities: [...room.amenities],
    images: [...room.images],
  };
}

export function getRoomsFromStore(): Room[] {
  return roomStore.map(cloneRoom);
}

export function getRoomBySlugFromStore(slug: string): Room | null {
  const room = roomStore.find((item) => item.slug === slug);
  return room ? cloneRoom(room) : null;
}

export function createRoomInStore(input: Omit<Room, "id">): Room {
  if (roomStore.some((item) => item.slug === input.slug)) {
    throw new Error("Slug already exists");
  }

  const newRoom: Room = {
    ...cloneRoom({ ...input, id: `room-${crypto.randomUUID()}` }),
  };

  roomStore.unshift(newRoom);
  return cloneRoom(newRoom);
}

export function updateRoomInStore(id: string, input: Partial<Omit<Room, "id">>): Room | null {
  const index = roomStore.findIndex((item) => item.id === id);

  if (index < 0) {
    return null;
  }

  if (input.slug && roomStore.some((item) => item.slug === input.slug && item.id !== id)) {
    throw new Error("Slug already exists");
  }

  const current = roomStore[index];
  const next: Room = {
    ...current,
    ...input,
    badges: input.badges ? [...input.badges] : [...current.badges],
    highlights: input.highlights ? [...input.highlights] : [...current.highlights],
    amenities: input.amenities ? [...input.amenities] : [...current.amenities],
    images: input.images ? [...input.images] : [...current.images],
  };

  roomStore[index] = next;
  return cloneRoom(next);
}

export function deleteRoomFromStore(id: string): boolean {
  const index = roomStore.findIndex((item) => item.id === id);

  if (index < 0) {
    return false;
  }

  roomStore.splice(index, 1);
  return true;
}
