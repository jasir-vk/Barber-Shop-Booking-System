import { z } from "zod/v4";

export const scheduleDaySchema = z.object({
  day_of_week: z.number().min(0).max(6),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM format"),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM format"),
  is_available: z.boolean(),
});

export const scheduleOverrideSchema = z.object({
  date: z.string(),
  is_available: z.boolean(),
  start_time: z.string().optional(),
  end_time: z.string().optional(),
  reason: z.string().optional(),
});

export type ScheduleDayInput = z.infer<typeof scheduleDaySchema>;
export type ScheduleOverrideInput = z.infer<typeof scheduleOverrideSchema>;
