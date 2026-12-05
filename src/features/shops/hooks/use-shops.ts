"use client";

import { useEffect, useState, useCallback } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { ShopWithServices, ShopFilterParams } from "../types/shop";

export function useShops(filters?: ShopFilterParams) {
  const supabase = useSupabase();
  const [shops, setShops] = useState<ShopWithServices[]>([]);
  const [allCities, setAllCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchShops = useCallback(async () => {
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

        // Fetch today's/weekly schedules for each owner so cards can show open/closed
        const { data: schedules } = await supabase
          .from("barber_schedules")
          .select("*")
          .in("barber_id", ownerIds);

        const schedulesByBarber = new Map<string, any[]>();
        for (const s of schedules || []) {
          const list = schedulesByBarber.get(s.barber_id) ?? [];
          list.push(s);
          schedulesByBarber.set(s.barber_id, list);
        }

        // Fetch ratings for all shops in one query and aggregate client-side
        const shopIds = data.map((s: any) => s.id);
        const { data: reviews } = await supabase
          .from("reviews")
          .select("shop_id, rating")
          .in("shop_id", shopIds);

        const ratingSums = new Map<string, { sum: number; count: number }>();
        for (const r of reviews || []) {
          const entry = ratingSums.get(r.shop_id) ?? { sum: 0, count: 0 };
          entry.sum += r.rating;
          entry.count += 1;
          ratingSums.set(r.shop_id, entry);
        }

        let shopsWithOwners = data.map((shop: any) => {
          const ratingEntry = ratingSums.get(shop.id);
          return {
            ...shop,
            owner: ownerMap.get(shop.owner_id) || null,
            schedules: schedulesByBarber.get(shop.owner_id) ?? [],
            avgRating: ratingEntry ? ratingEntry.sum / ratingEntry.count : null,
            reviewCount: ratingEntry?.count ?? 0,
          };
        }) as ShopWithServices[];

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
  }, [supabase, filters?.search, filters?.city]);

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  return { shops, allCities, loading, refetch: fetchShops };
}
