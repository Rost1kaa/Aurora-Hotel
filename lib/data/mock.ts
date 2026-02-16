import { Amenity, Room, Testimonial } from "@/lib/data/types";

export const rooms: Room[] = [
  {
    id: "r-aurora-suite",
    slug: "aurora-signature-suite",
    name: "Aurora Signature Suite",
    shortDescription: "Panoramic sea-facing suite with private lounge.",
    description:
      "A spacious corner suite with floor-to-ceiling windows, curated art details, and a private lounge designed for slow mornings and sunset evenings.",
    pricePerNight: 420,
    capacity: 3,
    viewType: "Sea View",
    sizeSqm: 58,
    bedType: "King Bed",
    badges: ["Popular", "Sea View"],
    featured: true,
    highlights: [
      "Private lounge zone",
      "Marble rain shower",
      "Sunset-facing balcony",
    ],
    amenities: [
      "Fast Wi-Fi",
      "Nespresso setup",
      "Smart TV",
      "Premium bath kit",
      "Room service",
    ],
    images: [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    id: "r-deluxe-sea",
    slug: "deluxe-sea-room",
    name: "Deluxe Sea Room",
    shortDescription: "Minimal room with a framed coastline panorama.",
    description:
      "Designed around calm textures and clean geometry, this room blends modern comfort with uninterrupted sea views from a full-width window seat.",
    pricePerNight: 290,
    capacity: 2,
    viewType: "Sea View",
    sizeSqm: 36,
    bedType: "Queen Bed",
    badges: ["Sea View"],
    featured: true,
    highlights: ["Window daybed", "Organic cotton linens", "In-room dining"],
    amenities: [
      "Fast Wi-Fi",
      "Smart TV",
      "Bluetooth speaker",
      "Rain shower",
    ],
    images: [
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    id: "r-skyline-loft",
    slug: "skyline-loft-room",
    name: "Skyline Loft",
    shortDescription: "Double-height city-facing loft with quiet workspace.",
    description:
      "A loft-style room tailored for focused travel and elevated rest, with dedicated workspace, crisp acoustic insulation, and city-light views.",
    pricePerNight: 260,
    capacity: 2,
    viewType: "City View",
    sizeSqm: 40,
    bedType: "King Bed",
    badges: ["New"],
    featured: true,
    highlights: ["Ergonomic desk", "High acoustic insulation", "Espresso corner"],
    amenities: [
      "Fast Wi-Fi",
      "Work desk",
      "Smart TV",
      "Rain shower",
      "Mini bar",
    ],
    images: [
      "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    id: "r-garden-studio",
    slug: "garden-studio",
    name: "Garden Studio",
    shortDescription: "Quiet studio opening into a private green courtyard.",
    description:
      "A calm ground-floor studio with direct access to landscaped gardens, ideal for guests who prefer privacy and easy indoor-outdoor flow.",
    pricePerNight: 210,
    capacity: 2,
    viewType: "Garden View",
    sizeSqm: 32,
    bedType: "Queen Bed",
    badges: [],
    featured: false,
    highlights: ["Courtyard entrance", "Reading nook", "Soft ambient lighting"],
    amenities: ["Fast Wi-Fi", "Smart TV", "Rain shower", "Terrace seating"],
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    id: "r-penthouse-red",
    slug: "penthouse-red-line",
    name: "Penthouse Red Line",
    shortDescription: "Top-floor retreat with expansive terrace and sea horizon.",
    description:
      "The most exclusive room category with private terrace dining, generous living space, and uninterrupted horizon views.",
    pricePerNight: 560,
    capacity: 4,
    viewType: "Sea View",
    sizeSqm: 74,
    bedType: "King Bed + Sofa Bed",
    badges: ["Popular", "Sea View"],
    featured: false,
    highlights: [
      "Private terrace dining",
      "Freestanding soaking tub",
      "Priority concierge",
    ],
    amenities: [
      "Fast Wi-Fi",
      "Nespresso setup",
      "Smart TV",
      "Premium bath kit",
      "Butler service",
    ],
    images: [
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    id: "r-urban-classic",
    slug: "urban-classic-room",
    name: "Urban Classic",
    shortDescription: "Compact premium room with tailored essentials.",
    description:
      "A thoughtfully designed modern room with all essentials in a compact footprint, ideal for short city-and-coast stays.",
    pricePerNight: 180,
    capacity: 2,
    viewType: "City View",
    sizeSqm: 26,
    bedType: "Queen Bed",
    badges: ["New"],
    featured: false,
    highlights: ["Express check-in", "Rain shower", "Blackout drapes"],
    amenities: ["Fast Wi-Fi", "Smart TV", "Coffee setup", "In-room safe"],
    images: [
      "https://images.unsplash.com/photo-1617104551722-3b2d51366417?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1616047006789-b7af8c3f58d2?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1600&q=80",
    ],
  },
];

export const amenities: Amenity[] = [
  {
    id: "a-spa",
    title: "Wellness Spa",
    description: "Signature treatments, steam rooms, and private recovery suites.",
    icon: "Sparkles",
  },
  {
    id: "a-pool",
    title: "Infinity Pool",
    description: "Heated rooftop pool with uninterrupted skyline and sea blend.",
    icon: "Waves",
  },
  {
    id: "a-gym",
    title: "Performance Gym",
    description: "24/7 training floor with premium equipment and recovery zone.",
    icon: "Dumbbell",
  },
  {
    id: "a-dining",
    title: "Chef's Table",
    description: "Contemporary tasting menu built around regional ingredients.",
    icon: "UtensilsCrossed",
  },
  {
    id: "a-concierge",
    title: "Concierge",
    description: "Private planning for transfers, reservations, and experiences.",
    icon: "Bell",
  },
  {
    id: "a-wifi",
    title: "High-Speed Wi-Fi",
    description: "Enterprise-grade network access in all rooms and shared zones.",
    icon: "Wifi",
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "t-1",
    guestName: "Olivia Martin",
    origin: "London, UK",
    quote:
      "Clean design, flawless service, and one of the calmest hotel environments I have experienced.",
    rating: 5,
  },
  {
    id: "t-2",
    guestName: "Ethan Cole",
    origin: "Boston, US",
    quote:
      "From check-in to checkout, every detail felt intentional. The sea-facing suite is exceptional.",
    rating: 5,
  },
  {
    id: "t-3",
    guestName: "Maya Novak",
    origin: "Berlin, DE",
    quote:
      "Minimal, elegant, and quiet. Exactly what I wanted for a short recharge trip.",
    rating: 5,
  },
];

