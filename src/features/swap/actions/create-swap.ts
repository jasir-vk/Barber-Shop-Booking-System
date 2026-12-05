"use server";

import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/features/notifications/actions/create-notification";
import type { Result } from "@/types/common";

export async function createSwapAction(input: {
  requester_booking_id: string;
  target_booking_id: string;
  message?: string;
}): Promise<Result<{ id: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  // Get both bookings
  const [reqRes, tgtRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("*")
      .eq("id", input.requester_booking_id)
      .eq("customer_id", user.id)
      .eq("status", "confirmed")
      .single(),
    supabase
      .from("bookings")
      .select("*")
      .eq("id", input.target_booking_id)
      .eq("status", "confirmed")
      .single(),
  ]);

  if (!reqRes.data) return { success: false, error: "Your booking not found or not confirmed" };
  if (!tgtRes.data) return { success: false, error: "Target booking not found or not confirmed" };

  const reqBooking = reqRes.data;
  const tgtBooking = tgtRes.data;

  // Validate same shop, same day, same barber
  if (reqBooking.shop_id !== tgtBooking.shop_id)
    return { success: false, error: "Both bookings must be at the same shop" };
  if (reqBooking.barber_id !== tgtBooking.barber_id)
    return { success: false, error: "Both bookings must be with the same barber" };

  const reqDate = new Date(reqBooking.starts_at).toDateString();
  const tgtDate = new Date(tgtBooking.starts_at).toDateString();
  if (reqDate !== tgtDate)
    return { success: false, error: "Both bookings must be on the same day" };

  // Calculate expiry: 15 min before the earlier slot
  const earlierTime = Math.min(
    new Date(reqBooking.starts_at).getTime(),
    new Date(tgtBooking.starts_at).getTime()
  );
  const expiresAt = new Date(earlierTime - 15 * 60 * 1000).toISOString();

  if (new Date(expiresAt) <= new Date())
    return { success: false, error: "Too late to request a swap — less than 15 min before the slot" };

  const { data, error } = await supabase
    .from("swap_requests")
    .insert({
      shop_id: reqBooking.shop_id,
      requester_booking_id: input.requester_booking_id,
      target_booking_id: input.target_booking_id,
      requester_id: user.id,
      target_id: tgtBooking.customer_id,
      message: input.message || null,
      expires_at: expiresAt,
    })
    .select("id")
    .single();

  if (error) {
    if (error.message.includes("unique")) {
      return { success: false, error: "A swap request already exists for these bookings" };
    }
    return { success: false, error: error.message };
  }

  await createNotification(
    tgtBooking.customer_id,
    "swap_requested",
    "Swap request received",
    "Another customer wants to swap booking times with you",
    "/bookings"
  );

  return { success: true, data: { id: data.id } };
}
