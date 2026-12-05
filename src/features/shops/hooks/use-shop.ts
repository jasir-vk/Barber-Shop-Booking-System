"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { ShopWithDetails } from "../types/shop";
import type { ReviewWithCustomer } from "@/types/database";

export function useShop(shopId: string) {
  const supabase = useSupabase();
  const [shop, setShop] = useState<ShopWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchShop() {
      setLoading(true);

      const { data, error } = await supabase
        .from("shops")
        .select("*, services(*)")
        .eq("id", shopId)
        .eq("is_active", true)
        .single();

      if (!error && data) {
        // Fetch owner profile, schedule, and reviews in parallel
        const [{ data: owner }, { data: schedules }, { data: reviews }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", data.owner_id).single(),
          supabase.from("barber_schedules").select("*").eq("barber_id", data.owner_id),
          supabase
            .from("reviews")
            .select("*, customer:profiles!customer_id(*)")
            .eq("shop_id", shopId)
            .order("created_at", { ascending: false }),
        ]);

        const reviewList = (reviews ?? []) as ReviewWithCustomer[];
        const avgRating = reviewList.length
          ? reviewList.reduce((sum, r) => sum + r.rating, 0) / reviewList.length
          : null;

        setShop({
          ...data,
          owner: owner || null,
          schedules: schedules ?? [],
          reviews: reviewList,
          avgRating,
          reviewCount: reviewList.length,
        } as ShopWithDetails);
      }

      setLoading(false);
    }

    if (shopId) fetchShop();
  }, [supabase, shopId]);

  return { shop, loading };
}
