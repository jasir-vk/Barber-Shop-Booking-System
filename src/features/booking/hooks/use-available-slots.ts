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

  // Use date string as dependency to avoid re-fetching on Date object reference changes
  const dateStr = date ? date.toISOString().split("T")[0] : null;

  useEffect(() => {
    if (!barberId || !dateStr) {
      setSlots([]);
      return;
    }

    async function fetchSlots() {
      setLoading(true);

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
  }, [supabase, barberId, dateStr, durationMinutes]);

  return { slots, loading };
}
