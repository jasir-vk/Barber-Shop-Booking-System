"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";

interface DashboardStats {
  todayBookings: number;
  monthRevenue: number;
  queueCount: number;
  totalBookings: number;
}

export function useDashboardStats(shopId: string | null) {
  const supabase = useSupabase();
  const [stats, setStats] = useState<DashboardStats>({
    todayBookings: 0,
    monthRevenue: 0,
    queueCount: 0,
    totalBookings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!shopId) return;

    async function fetchStats() {
      const today = new Date().toISOString().split("T")[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

      const [todayRes, revenueRes, queueRes, totalRes] = await Promise.all([
        supabase
          .from("bookings")
          .select("id", { count: "exact", head: true })
          .eq("shop_id", shopId)
          .gte("starts_at", `${today}T00:00:00`)
          .lt("starts_at", `${today}T23:59:59`)
          .not("status", "in", '("cancelled","no_show")'),
        supabase
          .from("bookings")
          .select("price_cents")
          .eq("shop_id", shopId)
          .eq("status", "completed")
          .gte("starts_at", monthStart),
        supabase
          .from("queue_entries")
          .select("id", { count: "exact", head: true })
          .eq("shop_id", shopId)
          .in("status", ["waiting", "in_service"]),
        supabase
          .from("bookings")
          .select("id", { count: "exact", head: true })
          .eq("shop_id", shopId)
          .not("status", "in", '("cancelled","no_show")'),
      ]);

      const revenue = (revenueRes.data ?? []).reduce((sum, b) => sum + b.price_cents, 0);

      setStats({
        todayBookings: todayRes.count ?? 0,
        monthRevenue: revenue,
        queueCount: queueRes.count ?? 0,
        totalBookings: totalRes.count ?? 0,
      });
      setLoading(false);
    }

    fetchStats();
  }, [supabase, shopId]);

  return { stats, loading };
}
