"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateBookingStatusAction } from "../actions/appointment-actions";
import type { Booking } from "@/types/database";

interface AppointmentActionsProps {
  booking: Booking;
  onUpdate: () => void;
}

export function AppointmentActions({ booking, onUpdate }: AppointmentActionsProps) {
  const [loading, setLoading] = useState(false);

  async function updateStatus(status: "confirmed" | "in_progress" | "completed" | "no_show") {
    setLoading(true);
    const result = await updateBookingStatusAction(booking.id, status);
    if (result.success) {
      toast.success(result.data.message);
      onUpdate();
    } else {
      toast.error(result.error);
    }
    setLoading(false);
  }

  return (
    <div className="flex items-center gap-1 justify-end">
      {booking.status === "pending" && (
        <>
          <Button size="sm" variant="outline" disabled={loading} onClick={() => updateStatus("confirmed")}>
            Confirm
          </Button>
          <Button size="sm" variant="ghost" disabled={loading} onClick={() => updateStatus("no_show")}>
            No-Show
          </Button>
        </>
      )}
      {booking.status === "confirmed" && (
        <Button size="sm" disabled={loading} onClick={() => updateStatus("in_progress")}>
          Start
        </Button>
      )}
      {booking.status === "in_progress" && (
        <Button size="sm" disabled={loading} onClick={() => updateStatus("completed")}>
          Complete
        </Button>
      )}
    </div>
  );
}
