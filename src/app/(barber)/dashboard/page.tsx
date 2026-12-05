"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { PageHeader } from "@/components/shared/page-header";
import { StatsGrid } from "@/features/dashboard/components/stats-grid";
import { TodaySchedule } from "@/features/dashboard/components/today-schedule";
import { RevenueChart } from "@/features/dashboard/components/revenue-chart";
import { useDashboardStats } from "@/features/dashboard/hooks/use-dashboard-stats";

export default function DashboardPage() {
  const supabase = useSupabase();
  const [shopId, setShopId] = useState<string | null>(null);

  useEffect(() => {
    async function getShop() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: shop } = await supabase
        .from("shops")
        .select("id")
        .eq("owner_id", user.id)
        .single();

      if (shop) setShopId(shop.id);
    }
    getShop();
  }, [supabase]);

  const { stats, dailyRevenue, loading } = useDashboardStats(shopId);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's your overview."
      />
      <StatsGrid
        todayBookings={stats.todayBookings}
        monthRevenue={stats.monthRevenue}
        queueCount={stats.queueCount}
        totalBookings={stats.totalBookings}
        loading={loading}
      />
      <RevenueChart data={dailyRevenue} loading={loading} />
      {shopId && <TodaySchedule shopId={shopId} />}
    </div>
  );
}
