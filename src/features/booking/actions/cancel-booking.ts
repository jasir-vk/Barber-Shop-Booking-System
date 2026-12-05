"use server";

import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/features/notifications/actions/create-notification";
import { formatDateTime } from "@/lib/utils/format";
import { CANCELLATION_CUTOFF_HOURS } from "@/lib/utils/constants";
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
    .select("status, customer_id, starts_at, barber_id")
    .eq("id", bookingId)
    .single();

  if (!booking) return { success: false, error: "Booking not found" };
  if (booking.customer_id !== user.id)
    return { success: false, error: "Not authorized" };
  if (!["pending", "confirmed"].includes(booking.status))
    return { success: false, error: "Cannot cancel this booking" };

  const hoursUntilStart = (new Date(booking.starts_at).getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursUntilStart < CANCELLATION_CUTOFF_HOURS) {
    return {
      success: false,
      error: "Too late to cancel. Contact the shop directly.",
    };
  }

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", bookingId);

  if (error) return { success: false, error: error.message };

  await createNotification(
    booking.barber_id,
    "booking_cancelled",
    "Booking cancelled",
    `A customer cancelled their appointment for ${formatDateTime(booking.starts_at)}`,
    "/dashboard/appointments"
  );

  return { success: true, data: { message: "Booking cancelled" } };
}
