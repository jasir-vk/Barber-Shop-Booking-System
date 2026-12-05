"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Calendar, Phone } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils/format";
import { AppointmentActions } from "./appointment-actions";
import type { BookingWithDetails } from "@/types/database";

interface AppointmentTableProps {
  shopId: string;
}

export function AppointmentTable({ shopId }: AppointmentTableProps) {
  const supabase = useSupabase();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchBookings() {
    setLoading(true);
    const { data } = await supabase
      .from("bookings")
      .select("*, service:services(*), customer:profiles!customer_id(*)")
      .eq("shop_id", shopId)
      .order("starts_at", { ascending: false })
      .limit(50);

    if (data) setBookings(data as BookingWithDetails[]);
    setLoading(false);
  }

  useEffect(() => {
    if (shopId) fetchBookings();
  }, [shopId]);

  if (loading) return <TableSkeleton rows={5} />;

  if (bookings.length === 0) {
    return (
      <EmptyState
        icon={<Calendar className="h-16 w-16" />}
        title="No appointments yet"
        description="Appointments will appear here when customers book."
      />
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Service</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking) => (
            <TableRow key={booking.id}>
              <TableCell className="text-sm">{formatDate(booking.starts_at)}</TableCell>
              <TableCell className="text-sm font-mono">
                {formatTime(new Date(booking.starts_at).toTimeString().slice(0, 5))}
              </TableCell>
              <TableCell className="text-sm">{booking.customer?.full_name || "—"}</TableCell>
              <TableCell className="text-sm">
                {booking.customer?.phone ? (
                  <a
                    href={`tel:${booking.customer.phone}`}
                    className="inline-flex items-center gap-2 text-foreground hover:text-primary"
                  >
                    <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                    <span>{booking.customer.phone}</span>
                  </a>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-sm">{booking.service?.name || "—"}</TableCell>
              <TableCell><StatusBadge status={booking.status} /></TableCell>
              <TableCell className="text-right">
                <AppointmentActions booking={booking} onUpdate={fetchBookings} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
