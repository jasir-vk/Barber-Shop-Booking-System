"use client";

import { useEffect, useState, useCallback } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { SwapRequestWithBookings } from "../types/swap";

export function useSwapRequests() {
  const supabase = useSupabase();
  const [incoming, setIncoming] = useState<SwapRequestWithBookings[]>([]);
  const [outgoing, setOutgoing] = useState<SwapRequestWithBookings[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSwaps = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const selectQuery =
      "*, requester:profiles!requester_id(*), target:profiles!target_id(*), requester_booking:bookings!requester_booking_id(*), target_booking:bookings!target_booking_id(*)";

    const [inRes, outRes] = await Promise.all([
      supabase
        .from("swap_requests")
        .select(selectQuery)
        .eq("target_id", user.id)
        .eq("status", "pending")
        .order("created_at", { ascending: false }),
      supabase
        .from("swap_requests")
        .select(selectQuery)
        .eq("requester_id", user.id)
        .in("status", ["pending", "accepted", "declined"])
        .order("created_at", { ascending: false }),
    ]);

    if (inRes.data) setIncoming(inRes.data as SwapRequestWithBookings[]);
    if (outRes.data) setOutgoing(outRes.data as SwapRequestWithBookings[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchSwaps();
  }, [fetchSwaps]);

  return { incoming, outgoing, loading, refetch: fetchSwaps };
}
