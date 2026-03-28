"use server";

import { createClient } from "@/lib/supabase/server";
import type { Result, BookingStatus } from "@/types/common";

export async function updateBookingStatusAction(
  bookingId: string,
  status: BookingStatus
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("bookings")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", bookingId);

  if (error) return { success: false, error: error.message };
  return { success: true, data: { message: `Booking marked as ${status}` } };
}
