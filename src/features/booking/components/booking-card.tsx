"use client";

import Link from "next/link";
import { MapPin, Calendar, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime, formatPrice } from "@/lib/utils/format";
import type { BookingWithDetails } from "@/types/database";

interface BookingCardProps {
  booking: BookingWithDetails;
}

export function BookingCard({ booking }: BookingCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">{booking.service?.name}</span>
              <StatusBadge status={booking.status} />
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {booking.shop?.name}
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <User className="h-3 w-3" />
              {booking.barber?.full_name}
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDateTime(booking.starts_at)}
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">{formatPrice(booking.price_cents)}</p>
            <Link href={`/bookings/${booking.id}`}>
              <Button variant="outline" size="sm" className="mt-2">
                View Details
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
