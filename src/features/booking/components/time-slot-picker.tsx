"use client";

import { useState, useEffect, useMemo } from "react";
import { format, addDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/utils/format";
import { useBookingStore } from "../stores/booking-store";
import { useAvailableSlots } from "../hooks/use-available-slots";

/**
 * Extract the UTC hours:minutes from an ISO timestamp string.
 * The barber's schedule is stored as local time but Postgres returns it as UTC.
 * We treat the UTC value AS the local display time (since schedule was entered as local).
 */
function getSlotDisplayTime(isoString: string): string {
  // Parse UTC time directly from the ISO string: "2026-03-30T09:00:00+00:00" → "09:00"
  const match = isoString.match(/T(\d{2}):(\d{2})/);
  if (!match) return "00:00";
  return `${match[1]}:${match[2]}`;
}

export function TimeSlotPicker() {
  const { selectedBarber, selectedService, selectedDate, selectedSlot, setDate, setSlot } =
    useBookingStore();

  const dates = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), []);

  // Auto-select first date on mount if none selected
  useEffect(() => {
    if (!selectedDate) {
      setDate(dates[0]);
    }
  }, [selectedDate, dates, setDate]);

  const currentDate = selectedDate || dates[0];

  const { slots, loading } = useAvailableSlots(
    selectedBarber?.id || null,
    currentDate,
    selectedService?.duration_minutes || 30
  );

  function handleDateSelect(date: Date) {
    setDate(date);
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Pick Date & Time</h3>

      {/* Date selector */}
      <div className="flex gap-2 overflow-x-auto pb-3">
        {dates.map((date, i) => {
          const isSelected =
            currentDate && date.toDateString() === currentDate.toDateString();
          return (
            <Button
              key={i}
              variant={isSelected ? "default" : "outline"}
              size="sm"
              className="shrink-0 flex-col h-auto py-2 px-3"
              onClick={() => handleDateSelect(date)}
            >
              <span className="text-xs opacity-70">
                {format(date, "EEE")}
              </span>
              <span className="text-sm font-semibold">
                {format(date, "d")}
              </span>
              <span className="text-xs opacity-70">
                {format(date, "MMM")}
              </span>
            </Button>
          );
        })}
      </div>

      {/* Time slots */}
      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No available slots on this day. Try another date.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((slot) => {
              const time = getSlotDisplayTime(slot.slot_start);
              const isSelected =
                selectedSlot?.slot_start === slot.slot_start;

              return (
                <Button
                  key={slot.slot_start}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className={cn(isSelected && "gradient-border")}
                  onClick={() => setSlot(slot)}
                >
                  {formatTime(time)}
                </Button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
