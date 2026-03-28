import { z } from "zod/v4";

export const serviceSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  duration_minutes: z.number().min(5, "Minimum 5 minutes").max(480, "Maximum 8 hours"),
  price_cents: z.number().min(100, "Minimum price is $1.00"),
});

export type ServiceInput = z.infer<typeof serviceSchema>;
