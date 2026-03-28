"use client";

import { useEffect, useState, useCallback } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { BarberSchedule, ScheduleOverride } from "@/types/database";

export function useSchedule(barberId: string | null) {
  const supabase = useSupabase();
  const [schedule, setSchedule] = useState<BarberSchedule[]>([]);
  const [overrides, setOverrides] = useState<ScheduleOverride[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSchedule = useCallback(async () => {
    if (!barberId) return;
    setLoading(true);

    const [scheduleRes, overridesRes] = await Promise.all([
      supabase
        .from("barber_schedules")
        .select("*")
        .eq("barber_id", barberId)
        .order("day_of_week"),
      supabase
        .from("schedule_overrides")
        .select("*")
        .eq("barber_id", barberId)
        .gte("date", new Date().toISOString().split("T")[0])
        .order("date"),
    ]);

    if (scheduleRes.data) setSchedule(scheduleRes.data);
    if (overridesRes.data) setOverrides(overridesRes.data);
    setLoading(false);
  }, [supabase, barberId]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  return { schedule, overrides, loading, refetch: fetchSchedule };
}
