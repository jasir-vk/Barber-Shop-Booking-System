"use server";

import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/features/notifications/actions/create-notification";
import { formatDateTime } from "@/lib/utils/format";
import { CANCELLATION_CUTOFF_HOURS } from "@/lib/utils/constants";
import type { Result } from "@/types/common";

export async function rescheduleBookingAction(
  bookingId: string,
  starts_at: string,
  ends_at: string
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
  if (booking.customer_id !== user.id) return { success: false, error: "Not authorized" };
  if (!["pending", "confirmed"].includes(booking.status)) {
    return { success: false, error: "Cannot reschedule this booking" };
  }

  const hoursUntilStart = (new Date(booking.starts_at).getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursUntilStart < CANCELLATION_CUTOFF_HOURS) {
    return { success: false, error: "Too late to reschedule. Contact the shop directly." };
  }

  // Re-validate the new slot is actually available
  const { data: slots } = await supabase.rpc("get_available_slots", {
    p_barber_id: booking.barber_id,
    p_date: starts_at.split("T")[0],
    p_duration_minutes: Math.round(
      (new Date(ends_at).getTime() - new Date(starts_at).getTime()) / 60000
    ),
  });

  const slotAvailable = (slots || []).some(
    (s: { slot_start: string }) => new Date(s.slot_start).getTime() === new Date(starts_at).getTime()
  );

  if (!slotAvailable) {
    return { success: false, error: "This time slot is no longer available" };
  }

  const { error } = await supabase
    .from("bookings")
    .update({ starts_at, ends_at, status: "confirmed", updated_at: new Date().toISOString() })
    .eq("id", bookingId);

  if (error) {
    if (error.message.includes("no_overlap")) {
      return { success: false, error: "This time slot conflicts with another booking" };
    }
    return { success: false, error: error.message };
  }

  await createNotification(
    booking.barber_id,
    "booking_rescheduled",
    "Booking rescheduled",
    `A customer moved their appointment to ${formatDateTime(starts_at)}`,
    "/dashboard/appointments"
  );

  return { success: true, data: { message: "Booking rescheduled" } };
}
