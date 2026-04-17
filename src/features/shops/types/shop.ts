import type { Shop, Service, Profile } from "@/types/database";

export interface ShopWithServices extends Shop {
  services: Service[];
  owner?: Profile | null;
}

export interface ShopWithDetails extends Shop {
  services: Service[];
  owner: Profile;
}

export interface ShopFilterParams {
  search?: string;
  city?: string;
}
