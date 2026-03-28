"use server";

import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/common";

export async function cancelBookingAction(
  bookingId: string
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Not authenticated" };

  const { data: booking } = await supabase
    .from("bookings")
    .select("status, customer_id")
    .eq("id", bookingId)
    .single();

  if (!booking) return { success: false, error: "Booking not found" };
  if (booking.customer_id !== user.id)
    return { success: false, error: "Not authorized" };
  if (!["pending", "confirmed"].includes(booking.status))
    return { success: false, error: "Cannot cancel this booking" };

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", bookingId);

  if (error) return { success: false, error: error.message };

  return { success: true, data: { message: "Booking cancelled" } };
}
