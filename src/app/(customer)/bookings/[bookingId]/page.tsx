"use client";

import { use, useEffect, useState, useCallback } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { BookingDetail } from "@/features/booking/components/booking-detail";
import { Skeleton } from "@/components/ui/skeleton";
import type { BookingWithDetails } from "@/types/database";

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = use(params);
  const supabase = useSupabase();
  const [booking, setBooking] = useState<BookingWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBooking = useCallback(async () => {
    const { data } = await supabase
      .from("bookings")
      .select(
        "*, shop:shops(*), service:services(*), barber:profiles!barber_id(*), customer:profiles!customer_id(*)"
      )
      .eq("id", bookingId)
      .single();

    if (data) setBooking(data as BookingWithDetails);
    setLoading(false);
  }, [supabase, bookingId]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-6 space-y-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 md:px-6 text-center">
        <h2 className="text-xl font-semibold">Booking not found</h2>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-6">
      <BookingDetail booking={booking} onUpdate={fetchBooking} />
    </div>
  );
}
