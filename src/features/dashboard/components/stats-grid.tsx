"use client";

import { Calendar, DollarSign, Users, TrendingUp } from "lucide-react";
import { StatsCard } from "./stats-card";
import { StatsSkeleton } from "@/components/shared/loading-skeleton";
import { formatPrice } from "@/lib/utils/format";

interface StatsGridProps {
  todayBookings: number;
  monthRevenue: number;
  queueCount: number;
  totalBookings: number;
  loading: boolean;
}

export function StatsGrid({ todayBookings, monthRevenue, queueCount, totalBookings, loading }: StatsGridProps) {
  if (loading) return <StatsSkeleton />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Today's Bookings"
        value={String(todayBookings)}
        description="appointments scheduled"
        icon={Calendar}
      />
      <StatsCard
        title="Revenue"
        value={formatPrice(monthRevenue)}
        description="this month"
        icon={DollarSign}
      />
      <StatsCard
        title="Queue"
        value={String(queueCount)}
        description="people waiting"
        icon={Users}
      />
      <StatsCard
        title="Total Bookings"
        value={String(totalBookings)}
        description="all time"
        icon={TrendingUp}
      />
    </div>
  );
}
