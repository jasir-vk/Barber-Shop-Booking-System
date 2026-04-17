"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { ShopWithServices, ShopFilterParams } from "../types/shop";

export function useShops(filters?: ShopFilterParams) {
  const supabase = useSupabase();
  const [shops, setShops] = useState<ShopWithServices[]>([]);
  const [allCities, setAllCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchShops() {
      setLoading(true);

      // Fetch all active shops with services (filter city at DB level if set)
      let query = supabase
        .from("shops")
        .select("*, services(*)")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (filters?.city) {
        query = query.ilike("city", `%${filters.city}%`);
      }

      const { data, error } = await query;

      if (!error && data && data.length > 0) {
        // Extract unique cities from ALL shops (before text filter)
        const cities = [...new Set(data.map((s: any) => s.city as string))].sort();
        setAllCities(cities);

        // Fetch owner profiles separately
        const ownerIds = [...new Set(data.map((s: any) => s.owner_id))];
        const { data: owners } = await supabase
          .from("profiles")
          .select("*")
          .in("id", ownerIds);

        const ownerMap = new Map((owners || []).map((o: any) => [o.id, o]));

        let shopsWithOwners = data.map((shop: any) => ({
          ...shop,
          owner: ownerMap.get(shop.owner_id) || null,
        })) as ShopWithServices[];

        // Client-side filter: search by shop name, city, OR service name
        if (filters?.search) {
          const searchLower = filters.search.toLowerCase();
          shopsWithOwners = shopsWithOwners.filter((shop) => {
            const nameMatch = shop.name.toLowerCase().includes(searchLower);
            const cityMatch = shop.city.toLowerCase().includes(searchLower);
            const serviceMatch = shop.services?.some(
              (s) => s.name.toLowerCase().includes(searchLower) ||
                     (s.description && s.description.toLowerCase().includes(searchLower))
            );
            return nameMatch || cityMatch || serviceMatch;
          });
        }

        setShops(shopsWithOwners);
      } else {
        setShops([]);
        if (!filters?.city) setAllCities([]);
      }

      setLoading(false);
    }

    fetchShops();
  }, [supabase, filters?.search, filters?.city]);

  return { shops, allCities, loading };
}
