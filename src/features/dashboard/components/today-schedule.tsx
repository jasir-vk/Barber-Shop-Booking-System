"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ListSkeleton } from "@/components/shared/loading-skeleton";
import { formatTime } from "@/lib/utils/format";
import type { BookingWithDetails } from "@/types/database";

interface TodayScheduleProps {
  shopId: string;
}

export function TodaySchedule({ shopId }: TodayScheduleProps) {
  const supabase = useSupabase();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      const today = new Date().toISOString().split("T")[0];

      const { data } = await supabase
        .from("bookings")
        .select("*, service:services(*), customer:profiles!customer_id(*)")
        .eq("shop_id", shopId)
        .gte("starts_at", `${today}T00:00:00`)
        .lt("starts_at", `${today}T23:59:59`)
        .not("status", "in", '("cancelled","no_show")')
        .order("starts_at");

      if (data) setBookings(data as BookingWithDetails[]);
      setLoading(false);
    }

    if (shopId) fetch();
  }, [supabase, shopId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today&apos;s Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <ListSkeleton items={3} />
        ) : bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No appointments scheduled for today.
          </p>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono text-muted-foreground w-16">
                    {formatTime(new Date(booking.starts_at).toTimeString().slice(0, 5))}
                  </span>
                  <div>
                    <span className="text-sm font-medium">
                      {booking.customer?.full_name || "Customer"}
                    </span>
                    <span className="mx-2 text-muted-foreground">·</span>
                    <span className="text-sm text-muted-foreground">
                      {booking.service?.name || "Service"}
                    </span>
                  </div>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
