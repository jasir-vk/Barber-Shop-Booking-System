import type {
  BookingStatus,
  PaymentStatus,
  QueueEntryStatus,
  SwapRequestStatus,
  UserRole,
  ShopBarberRole,
  ShopBarberStatus,
  NotificationType,
} from "./common";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  address: string;
  city: string;
  phone: string | null;
  image_url: string | null;
  is_active: boolean;
  queue_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  shop_id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price_cents: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface BarberSchedule {
  id: string;
  shop_id: string;
  barber_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

export interface ScheduleOverride {
  id: string;
  barber_id: string;
  date: string;
  is_available: boolean;
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
}

export interface Booking {
  id: string;
  customer_id: string;
  shop_id: string;
  barber_id: string;
  service_id: string;
  starts_at: string;
  ends_at: string;
  status: BookingStatus;
  price_cents: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  stripe_payment_intent_id: string;
  amount_cents: number;
  currency: string;
  status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export interface QueueEntry {
  id: string;
  shop_id: string;
  customer_id: string | null;
  customer_name: string;
  service_id: string | null;
  position: number;
  status: QueueEntryStatus;
  estimated_wait_minutes: number | null;
  joined_at: string;
  started_at: string | null;
  completed_at: string | null;
}

// Joined types for UI
export interface ShopWithServices extends Shop {
  services: Service[];
}

export interface BookingWithDetails extends Booking {
  shop: Shop;
  service: Service;
  barber: Profile;
  customer: Profile;
  payment?: Payment;
}

export interface QueueEntryWithService extends QueueEntry {
  service: Service | null;
}

export interface SwapRequest {
  id: string;
  shop_id: string;
  requester_booking_id: string;
  target_booking_id: string;
  requester_id: string;
  target_id: string;
  status: SwapRequestStatus;
  message: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface SwapRequestWithDetails extends SwapRequest {
  requester: Profile;
  target: Profile;
  requester_booking: Booking;
  target_booking: Booking;
}

export interface Review {
  id: string;
  booking_id: string;
  customer_id: string;
  shop_id: string;
  barber_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface ReviewWithCustomer extends Review {
  customer: Profile;
}

export interface ShopBarber {
  id: string;
  shop_id: string;
  barber_id: string;
  role: ShopBarberRole;
  status: ShopBarberStatus;
  created_at: string;
}

export interface ShopBarberWithProfile extends ShopBarber {
  barber: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  created_at: string;
}
