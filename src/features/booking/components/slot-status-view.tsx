"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SlotStatusRow } from "./slot-status-row";
import { QueueSummaryBar } from "./queue-summary-bar";
import { formatTime } from "@/lib/utils/format";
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

  const waitingCount = slots.filter(
    (s) => s.status === "waiting" || s.status === "next_up"
  ).length;

  if (loading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  if (slots.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Today&apos;s Schedule</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {slots.map((slot) => (
          <SlotStatusRow key={slot.time} slot={slot} />
        ))}
        <QueueSummaryBar
          waitingCount={waitingCount}
          slots={slots}
        />
      </CardContent>
    </Card>
  );
}
