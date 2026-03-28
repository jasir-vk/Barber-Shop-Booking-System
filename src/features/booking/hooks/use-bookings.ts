"use client";

import { useEffect, useState, useCallback } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { BookingWithDetails } from "@/types/database";

export function useBookings() {
  const supabase = useSupabase();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("bookings")
      .select(
        "*, shop:shops(*), service:services(*), barber:profiles!barber_id(*), customer:profiles!customer_id(*)"
      )
      .eq("customer_id", user.id)
      .order("starts_at", { ascending: false });

    if (data) setBookings(data as BookingWithDetails[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return { bookings, loading, refetch: fetchBookings };
}
