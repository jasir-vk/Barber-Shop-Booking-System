"use server";

import { createClient } from "@/lib/supabase/server";
import { createReviewSchema } from "../validators/review-schema";
import type { Result } from "@/types/common";

export async function createReviewAction(input: {
  booking_id: string;
  rating: number;
  comment?: string;
}): Promise<Result<{ id: string }>> {
  const parsed = createReviewSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Not authenticated" };

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, customer_id, shop_id, barber_id, status")
    .eq("id", parsed.data.booking_id)
    .single();

  if (!booking) return { success: false, error: "Booking not found" };
  if (booking.customer_id !== user.id) return { success: false, error: "Not authorized" };
  if (booking.status !== "completed") {
    return { success: false, error: "You can only rate completed bookings" };
  }

  const { data: review, error } = await supabase
    .from("reviews")
    .insert({
      booking_id: booking.id,
      customer_id: user.id,
      shop_id: booking.shop_id,
      barber_id: booking.barber_id,
      rating: parsed.data.rating,
      comment: parsed.data.comment || null,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "You've already rated this booking" };
    }
    return { success: false, error: error.message };
  }

  return { success: true, data: { id: review.id } };
}
