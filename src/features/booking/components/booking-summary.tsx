"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Calendar, User, Scissors, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatPrice, formatDuration } from "@/lib/utils/format";
import { format, parseISO } from "date-fns";
import { useBookingStore } from "../stores/booking-store";
import { createBookingAction } from "../actions/create-booking";

export function BookingSummary() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { shopId, selectedService, selectedBarber, selectedSlot, reset } =
    useBookingStore();

  if (!selectedService || !selectedBarber || !selectedSlot || !shopId) {
    return <p className="text-muted-foreground">Please complete all steps first.</p>;
  }

  async function handleConfirm() {
    setLoading(true);

    const result = await createBookingAction({
      shop_id: shopId!,
      barber_id: selectedBarber!.id,
      service_id: selectedService!.id,
      starts_at: selectedSlot!.slot_start,
      ends_at: selectedSlot!.slot_end,
    });

    if (result.success) {
      toast.success("Booking confirmed!");
      reset();
      router.push("/bookings");
    } else {
      toast.error(result.error);
    }
    setLoading(false);
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Review & Confirm</h3>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Scissors className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Service</p>
              <p className="font-medium">{selectedService.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Barber</p>
              <p className="font-medium">{selectedBarber.full_name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Date & Time</p>
              <p className="font-medium">
                {format(parseISO(selectedSlot.slot_start), "MMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="font-medium">
                {formatDuration(selectedService.duration_minutes)}
              </p>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold text-primary">
              {formatPrice(selectedService.price_cents)}
            </span>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Booking
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Payment integration coming in Phase 4
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
