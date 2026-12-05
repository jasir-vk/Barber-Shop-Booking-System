export type UserRole = "customer" | "barber";

export type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E };

export type PaginatedResponse<T> = {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";

export type QueueEntryStatus = "waiting" | "in_service" | "completed" | "removed";

export type SwapRequestStatus = "pending" | "accepted" | "declined" | "expired" | "cancelled";

export type ShopBarberRole = "owner" | "barber";
export type ShopBarberStatus = "active" | "removed";

export type NotificationType =
  | "booking_confirmed"
  | "booking_cancelled"
  | "booking_rescheduled"
  | "swap_requested"
  | "swap_accepted"
  | "swap_declined";
