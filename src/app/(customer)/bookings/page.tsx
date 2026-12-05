"use client";

import { Calendar } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListSkeleton } from "@/components/shared/loading-skeleton";
import { BookingCard } from "@/features/booking/components/booking-card";
import { SwapNotification } from "@/features/swap/components/swap-notification";
import { SwapRequestsList } from "@/features/swap/components/swap-requests-list";
import { PullToRefresh } from "@/components/shared/pull-to-refresh";
import { useBookings } from "@/features/booking/hooks/use-bookings";
import { useSwapRequests } from "@/features/swap/hooks/use-swap-requests";

export default function BookingsPage() {
  const { bookings, loading, refetch } = useBookings();
  const { incoming, outgoing, refetch: refetchSwaps } = useSwapRequests();

  function handleSwapUpdate() {
    refetchSwaps();
    refetch();
  }

  async function handleRefresh() {
    await Promise.all([refetch(), refetchSwaps()]);
  }

  return (
    <PullToRefresh onRefresh={handleRefresh}>
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <PageHeader
        title="My Bookings"
        description="View and manage your appointments"
      />

      <div className="mt-6 space-y-6">
        {/* Incoming swap requests */}
        {incoming.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">
              Swap Requests
            </h3>
            {incoming.map((swap) => (
              <SwapNotification
                key={swap.id}
                swap={swap}
                onUpdate={handleSwapUpdate}
              />
            ))}
          </div>
        )}

        {/* Outgoing swap requests */}
        <SwapRequestsList swaps={outgoing} type="outgoing" />

        {/* Bookings list */}
        {loading ? (
          <ListSkeleton items={3} />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<Calendar className="h-16 w-16" />}
            title="No bookings yet"
            description="When you book an appointment, it will appear here."
          />
        ) : (
          <div className="space-y-3">
            {bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </div>
    </PullToRefresh>
  );
}
