"use server";

import { createClient } from "@/lib/supabase/server";
import { createBookingSchema } from "../validators/booking-schema";
import { createNotification } from "@/features/notifications/actions/create-notification";
import { formatDateTime } from "@/lib/utils/format";
import type { Result } from "@/types/common";

export async function createBookingAction(input: {
  shop_id: string;
  barber_id: string;
  service_id: string;
  starts_at: string;
  ends_at: string;
  notes?: string;
}): Promise<Result<{ id: string }>> {
  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Not authenticated" };

  // Get service price
  const { data: service } = await supabase
    .from("services")
    .select("price_cents")
    .eq("id", parsed.data.service_id)
    .single();

  if (!service) return { success: false, error: "Service not found" };

  // Re-validate slot availability
  const { data: slots } = await supabase.rpc("get_available_slots", {
    p_barber_id: parsed.data.barber_id,
    p_date: parsed.data.starts_at.split("T")[0],
    p_duration_minutes: 30,
  });

  const slotAvailable = (slots || []).some(
    (s: { slot_start: string }) =>
      new Date(s.slot_start).getTime() === new Date(parsed.data.starts_at).getTime()
  );

  if (!slotAvailable) {
    return { success: false, error: "This time slot is no longer available" };
  }

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      customer_id: user.id,
      shop_id: parsed.data.shop_id,
      barber_id: parsed.data.barber_id,
      service_id: parsed.data.service_id,
      starts_at: parsed.data.starts_at,
      ends_at: parsed.data.ends_at,
      price_cents: service.price_cents,
      notes: parsed.data.notes || null,
      status: "confirmed",
    })
    .select("id")
    .single();

  if (error) {
    if (error.message.includes("no_overlap")) {
      return { success: false, error: "This time slot conflicts with another booking" };
    }
    return { success: false, error: error.message };
  }

  const when = formatDateTime(parsed.data.starts_at);
  await createNotification(
    parsed.data.barber_id,
    "booking_confirmed",
    "New booking",
    `A customer booked an appointment for ${when}`,
    "/dashboard/appointments"
  );
  await createNotification(
    user.id,
    "booking_confirmed",
    "Booking confirmed",
    `Your appointment is confirmed for ${when}`,
    `/bookings/${booking.id}`
  );

  return { success: true, data: { id: booking.id } };
}
