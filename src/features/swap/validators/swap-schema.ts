import { z } from "zod/v4";

export const createSwapSchema = z.object({
  requester_booking_id: z.string().uuid(),
  target_booking_id: z.string().uuid(),
  message: z.string().max(200).optional(),
});

export type CreateSwapInput = z.infer<typeof createSwapSchema>;
