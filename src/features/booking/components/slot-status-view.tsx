"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronUp } from "lucide-react";
import { SlotStatusRow } from "./slot-status-row";
import { QueueSummaryBar } from "./queue-summary-bar";
import { DEFAULT_SLOT_DURATION } from "@/lib/utils/constants";
import type { Booking, Service } from "@/types/database";

interface SlotStatusViewProps {
  shopId: string;
  barberId: string;
}

interface SlotDisplay {
  time: string;
  customerName: string | null;
  serviceName: string | null;
  status: "cutting" | "next_up" | "waiting" | "booked" | "available";
  bookingId: string | null;
}

export function SlotStatusView({ shopId, barberId }: SlotStatusViewProps) {
  const supabase = useSupabase();
  const [slots, setSlots] = useState<SlotDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    async function fetchTodaySlots() {
      const today = new Date().toISOString().split("T")[0];

      // Get today's bookings
      const { data: bookings } = await supabase
        .from("bookings")
        .select("*, service:services(name, duration_minutes), customer:profiles!customer_id(full_name)")
        .eq("shop_id", shopId)
        .eq("barber_id", barberId)
        .gte("starts_at", `${today}T00:00:00`)
        .lt("starts_at", `${today}T23:59:59`)
        .not("status", "in", '("cancelled","no_show")')
        .order("starts_at");

      // Get schedule for today
      const dayOfWeek = new Date().getDay();
      const { data: schedule } = await supabase
        .from("barber_schedules")
        .select("start_time, end_time")
        .eq("barber_id", barberId)
        .eq("day_of_week", dayOfWeek)
        .eq("is_available", true)
        .single();

      if (!schedule) {
        setSlots([]);
        setLoading(false);
        return;
      }

      // Build slot grid
      const slotList: SlotDisplay[] = [];
      const [startH, startM] = schedule.start_time.split(":").map(Number);
      const [endH, endM] = schedule.end_time.split(":").map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;

      let foundInProgress = false;
      let firstConfirmedAfterCutting = false;

      for (let m = startMinutes; m < endMinutes; m += DEFAULT_SLOT_DURATION) {
        const h = Math.floor(m / 60);
        const min = m % 60;
        const timeStr = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;

        const booking = (bookings || []).find((b: any) => {
          const bTime = new Date(b.starts_at).toTimeString().slice(0, 5);
          return bTime === timeStr;
        }) as any;

        if (booking) {
          let status: SlotDisplay["status"] = "booked";

          if (booking.status === "in_progress") {
            status = "cutting";
            foundInProgress = true;
            firstConfirmedAfterCutting = false;
          } else if (booking.status === "confirmed") {
            if (foundInProgress && !firstConfirmedAfterCutting) {
              status = "next_up";
              firstConfirmedAfterCutting = true;
            } else if (new Date(booking.starts_at) > new Date()) {
              status = "waiting";
            } else {
              status = "waiting";
            }
          }

          slotList.push({
            time: timeStr,
            customerName: booking.customer?.full_name || "Booked",
            serviceName: booking.service?.name || null,
            status,
            bookingId: booking.id,
          });
        } else {
          slotList.push({
            time: timeStr,
            customerName: null,
            serviceName: null,
            status: "available",
            bookingId: null,
          });
        }
      }

      setSlots(slotList);
      setLoading(false);
    }

    fetchTodaySlots();
  }, [supabase, shopId, barberId]);

  // Split slots into past and upcoming based on current time
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const pastSlots = slots.filter((slot) => {
    const [h, m] = slot.time.split(":").map(Number);
    return h * 60 + m + DEFAULT_SLOT_DURATION <= currentMinutes;
  });

  const upcomingSlots = slots.filter((slot) => {
    const [h, m] = slot.time.split(":").map(Number);
    return h * 60 + m + DEFAULT_SLOT_DURATION > currentMinutes;
  });

  const waitingCount = slots.filter(
    (s) => s.status === "waiting" || s.status === "next_up"
  ).length;

  if (loading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  if (slots.length === 0) return null;

  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg">Today&apos;s Schedule</CardTitle>
        {upcomingSlots.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {upcomingSlots.filter((s) => s.status === "available").length} slots available
          </span>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {/* Past slots (collapsed by default) */}
        {pastSlots.length > 0 && (
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPast(!showPast)}
              className="w-full justify-center gap-2 text-xs text-muted-foreground mb-2"
            >
              {showPast ? (
                <>
                  <ChevronUp className="h-3 w-3" />
                  Hide past slots ({pastSlots.length})
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" />
                  Show past slots ({pastSlots.length})
                </>
              )}
            </Button>
            {showPast && (
              <div className="space-y-2 opacity-50 mb-3">
                {pastSlots.map((slot) => (
                  <SlotStatusRow key={slot.time} slot={slot} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Upcoming slots (always visible) */}
        {upcomingSlots.length > 0 ? (
          upcomingSlots.map((slot) => (
            <SlotStatusRow key={slot.time} slot={slot} />
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">
            No more slots available today.
          </p>
        )}

        <QueueSummaryBar
          waitingCount={waitingCount}
          slots={slots}
        />
      </CardContent>
    </Card>
  );
}
