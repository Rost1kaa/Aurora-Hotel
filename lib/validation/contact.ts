import { z } from "zod";

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  subject: z.string().trim().max(140, "Subject is too long").optional().or(z.literal("")),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(2000),
});

export type ContactPayload = z.infer<typeof contactSchema>;

