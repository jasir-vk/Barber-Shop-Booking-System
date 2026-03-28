"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { Shop, Service } from "@/types/database";
import type { ShopWithServices, ShopFilterParams } from "../types/shop";

export function useShops(filters?: ShopFilterParams) {
  const supabase = useSupabase();
  const [shops, setShops] = useState<ShopWithServices[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchShops() {
      setLoading(true);

      let query = supabase
        .from("shops")
        .select("*, services(*)")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (filters?.search) {
        query = query.or(
          `name.ilike.%${filters.search}%,city.ilike.%${filters.search}%`
        );
      }

      if (filters?.city) {
        query = query.ilike("city", `%${filters.city}%`);
      }

      const { data, error } = await query;

      if (!error && data) {
        setShops(data as ShopWithServices[]);
      }

      setLoading(false);
    }

    fetchShops();
  }, [supabase, filters?.search, filters?.city]);

  return { shops, loading };
}
