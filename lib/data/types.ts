export type RoomViewType = "Sea View" | "City View" | "Garden View";

export type RoomBadge = string;

export type Room = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  viewType: RoomViewType;
  sizeSqm: number;
  bedType: string;
  badges: RoomBadge[];
  featured: boolean;
  highlights: string[];
  amenities: string[];
  images: string[];
};

export type Amenity = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export type Testimonial = {
  id: string;
  guestName: string;
  origin: string;
  quote: string;
  rating: number;
};

export type BookingStatus = "pending" | "contacted" | "confirmed" | "cancelled";

export type Booking = {
  id: string;
  roomSlug: string;
  fullName: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  notes?: string;
  contacted: boolean;
  createdAt: string;
  status: BookingStatus;
};

