import { z } from "zod/v4";

export const serviceSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  duration_minutes: z.number().min(5, "Minimum 5 minutes").max(480, "Maximum 8 hours"),
  price_dollars: z.number().min(1, "Minimum price is $1.00").max(9999, "Maximum price is $9,999"),
});

export type ServiceInput = z.infer<typeof serviceSchema>;

/** Convert form input (dollars) to storage format (cents) */
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

/** Convert storage format (cents) to form display (dollars) */
export function centsToDollars(cents: number): number {
  return cents / 100;
}
