import { z } from "zod";

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function isIsoDate(value: string): boolean {
  if (!isoDatePattern.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

const dateField = (requiredMessage: string) =>
  z
    .string()
    .trim()
    .min(1, requiredMessage)
    .refine(isIsoDate, "Use a valid date");

export const bookingSchema = z
  .object({
    roomSlug: z.string().trim().min(1, "Room selection is required"),
    checkIn: dateField("Check-in date is required"),
    checkOut: dateField("Check-out date is required"),
    guests: z.coerce.number().int().min(1).max(6),
    fullName: z.string().trim().min(2, "Full name is required").max(120),
    email: z.string().trim().email("Valid email is required"),
    phone: z
      .string()
      .trim()
      .min(7, "Phone number is required")
      .max(24, "Phone number is too long")
      .regex(/^[0-9+().\-\s]+$/, "Phone number is invalid"),
    notes: z.string().trim().max(500).optional().or(z.literal("")),
  })
  .refine((data) => new Date(data.checkIn).getTime() < new Date(data.checkOut).getTime(), {
    message: "Check-out must be after check-in",
    path: ["checkOut"],
  });

export type BookingPayload = z.infer<typeof bookingSchema>;

