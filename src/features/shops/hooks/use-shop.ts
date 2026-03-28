"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { ShopWithDetails } from "../types/shop";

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
        // Fetch owner profile separately
        const { data: owner } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.owner_id)
          .single();

        setShop({ ...data, owner: owner || null } as ShopWithDetails);
      }

      setLoading(false);
    }

    if (shopId) fetchShop();
  }, [supabase, shopId]);

  return { shop, loading };
}
