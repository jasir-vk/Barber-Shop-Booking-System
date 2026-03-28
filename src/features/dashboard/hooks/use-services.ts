"use client";

import { useEffect, useState, useCallback } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { Service } from "@/types/database";

export function useServices(shopId: string | null) {
  const supabase = useSupabase();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchServices = useCallback(async () => {
    if (!shopId) return;
    setLoading(true);

    const { data } = await supabase
      .from("services")
      .select("*")
      .eq("shop_id", shopId)
      .order("sort_order", { ascending: true });

    if (data) setServices(data);
    setLoading(false);
  }, [supabase, shopId]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return { services, loading, refetch: fetchServices };
}
