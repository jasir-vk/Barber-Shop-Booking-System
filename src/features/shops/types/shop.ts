import type { Shop, Service, Profile, BarberSchedule, ReviewWithCustomer } from "@/types/database";

export interface ShopWithServices extends Shop {
  services: Service[];
  owner?: Profile | null;
  schedules?: BarberSchedule[];
  avgRating?: number | null;
  reviewCount?: number;
}

export interface ShopWithDetails extends Shop {
  services: Service[];
  owner: Profile;
  schedules?: BarberSchedule[];
  reviews?: ReviewWithCustomer[];
  avgRating?: number | null;
  reviewCount?: number;
}

export interface ShopFilterParams {
  search?: string;
  city?: string;
}
