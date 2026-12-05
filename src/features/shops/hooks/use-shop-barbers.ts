"use client";

import { useCallback, useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { ShopBarberWithProfile } from "@/types/database";

export function useShopBarbers(shopId: string | null) {
  const supabase = useSupabase();
  const [shopBarbers, setShopBarbers] = useState<ShopBarberWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBarbers = useCallback(async () => {
    if (!shopId) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const { data } = await supabase
      .from("shop_barbers")
      .select("*, barber:profiles!barber_id(*)")
      .eq("shop_id", shopId)
      .eq("status", "active")
      .order("created_at");

    setShopBarbers((data ?? []) as ShopBarberWithProfile[]);
    setLoading(false);
  }, [supabase, shopId]);

  useEffect(() => {
    fetchBarbers();
  }, [fetchBarbers]);

  return { shopBarbers, barbers: shopBarbers.map((sb) => sb.barber), loading, refetch: fetchBarbers };
}
