"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatDateTime } from "@/lib/utils/format";
import { createSwapAction } from "../actions/create-swap";
import type { Booking } from "@/types/database";

interface SwapRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  myBookings: Booking[];
  targetBooking: Booking;
  onSuccess: () => void;
}

export function SwapRequestDialog({
  open,
  onOpenChange,
  myBookings,
  targetBooking,
  onSuccess,
}: SwapRequestDialogProps) {
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!selectedBookingId) {
      toast.error("Select one of your bookings to offer");
      return;
    }

    setLoading(true);
    const result = await createSwapAction({
      requester_booking_id: selectedBookingId,
      target_booking_id: targetBooking.id,
      message: message || undefined,
    });

    if (result.success) {
      toast.success("Swap request sent!");
      onOpenChange(false);
      setMessage("");
      setSelectedBookingId(null);
      onSuccess();
    } else {
      toast.error(result.error);
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request Swap</DialogTitle>
          <DialogDescription>
            Swap your slot with {formatDateTime(targetBooking.starts_at)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Select your booking to offer</Label>
            <div className="mt-2 space-y-2">
              {myBookings.map((b) => (
                <div
                  key={b.id}
                  className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                    selectedBookingId === b.id
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50"
                  }`}
                  onClick={() => setSelectedBookingId(b.id)}
                >
                  <p className="text-sm font-medium">
                    {formatDateTime(b.starts_at)}
                  </p>
                </div>
              ))}
            </div>
            {myBookings.length === 0 && (
              <p className="text-sm text-muted-foreground mt-2">
                You have no confirmed bookings on this day to swap.
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="message">Message (optional)</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="I can come earlier, swap?"
              rows={2}
              className="mt-1"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || !selectedBookingId}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Request
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
