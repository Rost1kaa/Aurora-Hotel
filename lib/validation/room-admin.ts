import { z } from "zod";

const roomViewTypeSchema = z.enum(["Sea View", "City View", "Garden View"]);
const listFieldSchema = z.array(z.string().trim().min(1).max(160)).max(30);

export const adminRoomCreateSchema = z.object({
  name: z.string().trim().min(2, "Room name is required").max(120, "Room name is too long"),
  nameKa: z.string().trim().min(2).max(120).optional(),
  nameEn: z.string().trim().min(2).max(120).optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(120, "Slug is too long")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens"),
  pricePerNight: z.coerce.number().int().min(1, "Price must be at least 1").max(100000),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1").max(12),
  viewType: roomViewTypeSchema,
  description: z.string().trim().min(5).max(4000).optional(),
  descriptionKa: z.string().trim().min(5).max(4000).optional(),
  descriptionEn: z.string().trim().min(5).max(4000).optional(),
  sizeSqm: z.coerce.number().int().min(10).max(500).optional(),
  bedType: z.string().trim().min(2).max(80).optional(),
  featured: z.boolean().optional(),
  badges: listFieldSchema.optional(),
  highlights: listFieldSchema.optional(),
  amenities: listFieldSchema.optional(),
  images: z.array(z.string().trim().url("Image URL must be valid")).max(20).optional(),
});

export const adminRoomUpdateSchema = adminRoomCreateSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "At least one field must be provided");

export type AdminRoomCreatePayload = z.infer<typeof adminRoomCreateSchema>;
export type AdminRoomUpdatePayload = z.infer<typeof adminRoomUpdateSchema>;
