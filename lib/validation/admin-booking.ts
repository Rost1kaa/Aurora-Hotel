import { z } from "zod";

const bookingStatusSchema = z.enum(["pending", "contacted", "confirmed", "cancelled"]);

export const adminBookingUpdateSchema = z
  .object({
    status: bookingStatusSchema.optional(),
    contacted: z.boolean().optional(),
  })
  .refine((data) => data.status !== undefined || data.contacted !== undefined, {
    message: "At least one field must be provided.",
  });

export type AdminBookingUpdatePayload = z.infer<typeof adminBookingUpdateSchema>;
