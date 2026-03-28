"use client";

import { useEffect } from "react";
import { useSupabase } from "@/providers/supabase-provider";

export function useRealtimeSwaps(userId: string | null, onUpdate: () => void) {
  const supabase = useSupabase();

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`swaps:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "swap_requests",
          filter: `target_id=eq.${userId}`,
        },
        () => onUpdate()
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "swap_requests",
          filter: `requester_id=eq.${userId}`,
        },
        () => onUpdate()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId, onUpdate]);
}
