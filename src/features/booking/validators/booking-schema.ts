import { z } from "zod/v4";

export const createBookingSchema = z.object({
  shop_id: z.string().uuid(),
  barber_id: z.string().uuid(),
  service_id: z.string().uuid(),
  starts_at: z.string(),
  ends_at: z.string(),
  notes: z.string().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
