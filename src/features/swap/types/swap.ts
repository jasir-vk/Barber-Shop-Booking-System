import type { Booking, Profile } from "@/types/database";

export interface SwapRequestWithBookings {
  id: string;
  shop_id: string;
  requester_booking_id: string;
  target_booking_id: string;
  requester_id: string;
  target_id: string;
  status: string;
  message: string | null;
  expires_at: string;
  created_at: string;
  requester: Profile;
  target: Profile;
  requester_booking: Booking;
  target_booking: Booking;
}
