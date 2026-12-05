"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";

interface DashboardStats {
  todayBookings: number;
  monthRevenue: number;
  queueCount: number;
  totalBookings: number;
}

export interface DailyRevenue {
  date: string;
  revenue: number;
}

export function useDashboardStats(shopId: string | null) {
  const supabase = useSupabase();
  const [stats, setStats] = useState<DashboardStats>({
    todayBookings: 0,
    monthRevenue: 0,
    queueCount: 0,
    totalBookings: 0,
  });
  const [dailyRevenue, setDailyRevenue] = useState<DailyRevenue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!shopId) return;

    async function fetchStats() {
      const now = new Date();
      const today = now.toISOString().split("T")[0];
      const monthStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthStart = monthStartDate.toISOString();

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
          .select("price_cents, starts_at")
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

      const revenueRows = revenueRes.data ?? [];
      const revenue = revenueRows.reduce((sum, b) => sum + b.price_cents, 0);

      // Build a day-by-day revenue series for the current month so far
      const daysSoFar = now.getDate();
      const revenueByDay = new Map<string, number>();
      for (const row of revenueRows as { price_cents: number; starts_at: string }[]) {
        const day = row.starts_at.split("T")[0];
        revenueByDay.set(day, (revenueByDay.get(day) ?? 0) + row.price_cents);
      }

      const series: DailyRevenue[] = [];
      for (let d = 1; d <= daysSoFar; d++) {
        const date = new Date(now.getFullYear(), now.getMonth(), d).toISOString().split("T")[0];
        series.push({ date, revenue: revenueByDay.get(date) ?? 0 });
      }

      setDailyRevenue(series);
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

  return { stats, dailyRevenue, loading };
}
