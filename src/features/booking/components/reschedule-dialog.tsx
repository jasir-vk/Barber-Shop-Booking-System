"use client";

import { useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/utils/format";
import { useAvailableSlots } from "../hooks/use-available-slots";
import { rescheduleBookingAction } from "../actions/reschedule-booking";
import type { BookingWithDetails } from "@/types/database";

interface RescheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: BookingWithDetails;
  onRescheduled: () => void;
}

function getSlotDisplayTime(isoString: string): string {
  const match = isoString.match(/T(\d{2}):(\d{2})/);
  if (!match) return "00:00";
  return `${match[1]}:${match[2]}`;
}

export function RescheduleDialog({ open, onOpenChange, booking, onRescheduled }: RescheduleDialogProps) {
  const dates = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), []);
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const [selectedSlot, setSelectedSlot] = useState<{ slot_start: string; slot_end: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { slots, loading } = useAvailableSlots(
    booking.barber_id,
    open ? selectedDate : null,
    booking.service?.duration_minutes || 30
  );

  async function handleConfirm() {
    if (!selectedSlot) {
      toast.error("Please select a time slot");
      return;
    }
    setSubmitting(true);
    const result = await rescheduleBookingAction(booking.id, selectedSlot.slot_start, selectedSlot.slot_end);
    setSubmitting(false);

    if (result.success) {
      toast.success(result.data.message);
      onOpenChange(false);
      onRescheduled();
    } else {
      toast.error(result.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reschedule Booking</DialogTitle>
          <DialogDescription>Pick a new date and time for your {booking.service?.name} appointment.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {dates.map((date, i) => {
            const isSelected = date.toDateString() === selectedDate.toDateString();
            return (
              <Button
                key={i}
                variant={isSelected ? "default" : "outline"}
                size="sm"
                className="shrink-0 flex-col h-auto py-2 px-3"
                onClick={() => {
                  setSelectedDate(date);
                  setSelectedSlot(null);
                }}
              >
                <span className="text-xs opacity-70">{format(date, "EEE")}</span>
                <span className="text-sm font-semibold">{format(date, "d")}</span>
                <span className="text-xs opacity-70">{format(date, "MMM")}</span>
              </Button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            No available slots on this day. Try another date.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((slot) => {
              const time = getSlotDisplayTime(slot.slot_start);
              const isSelected = selectedSlot?.slot_start === slot.slot_start;
              return (
                <Button
                  key={slot.slot_start}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className={cn(isSelected && "gradient-border")}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {formatTime(time)}
                </Button>
              );
            })}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={submitting || !selectedSlot}>
            {submitting ? "Rescheduling..." : "Confirm New Time"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
