"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";

interface TimeSlot {
  slot_start: string;
  slot_end: string;
}

export function useAvailableSlots(
  barberId: string | null,
  date: Date | null,
  durationMinutes: number
) {
  const supabase = useSupabase();
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!barberId || !date) {
      setSlots([]);
      return;
    }

    async function fetchSlots() {
      setLoading(true);
      const dateStr = date!.toISOString().split("T")[0];

      const { data, error } = await supabase.rpc("get_available_slots", {
        p_barber_id: barberId,
        p_date: dateStr,
        p_duration_minutes: durationMinutes,
      });

      if (!error && data) {
        setSlots(data as TimeSlot[]);
      } else {
        setSlots([]);
      }
      setLoading(false);
    }

    fetchSlots();
  }, [supabase, barberId, date, durationMinutes]);

  return { slots, loading };
}
