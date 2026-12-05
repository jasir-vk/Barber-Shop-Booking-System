"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, User, Scissors, Clock, ArrowLeft, Star } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { StarRating } from "@/components/shared/star-rating";
import { BookingStatusTimeline } from "./booking-status-timeline";
import { RescheduleDialog } from "./reschedule-dialog";
import { ReviewForm } from "@/features/reviews/components/review-form";
import { useSupabase } from "@/providers/supabase-provider";
import { formatDateTime, formatPrice, formatDuration } from "@/lib/utils/format";
import { cancelBookingAction } from "../actions/cancel-booking";
import { CANCELLATION_CUTOFF_HOURS } from "@/lib/utils/constants";
import type { BookingWithDetails, Review } from "@/types/database";

interface BookingDetailProps {
  booking: BookingWithDetails;
  onUpdate: () => void;
}

export function BookingDetail({ booking, onUpdate }: BookingDetailProps) {
  const router = useRouter();
  const supabase = useSupabase();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [reviewLoading, setReviewLoading] = useState(booking.status === "completed");

  const isCancellableStatus = ["pending", "confirmed"].includes(booking.status);
  const hoursUntilStart = (new Date(booking.starts_at).getTime() - Date.now()) / (1000 * 60 * 60);
  const tooLateToCancel = hoursUntilStart < CANCELLATION_CUTOFF_HOURS;
  const canCancel = isCancellableStatus && !tooLateToCancel;

  async function fetchReview() {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("booking_id", booking.id)
      .maybeSingle();
    setExistingReview(data as Review | null);
    setReviewLoading(false);
  }

  useEffect(() => {
    if (booking.status !== "completed") return;
    fetchReview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, booking.id, booking.status]);

  async function handleCancel() {
    setCancelling(true);
    const result = await cancelBookingAction(booking.id);
    if (result.success) {
      toast.success(result.data.message);
      onUpdate();
    } else {
      toast.error(result.error);
    }
    setCancelling(false);
    setCancelOpen(false);
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.push("/bookings")} className="gap-2">
        <ArrowLeft className="h-4 w-4" /> Back to Bookings
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Booking Details</CardTitle>
            <StatusBadge status={booking.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Scissors className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Service</p>
                <p className="font-medium">{booking.service?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Barber</p>
                <p className="font-medium">{booking.barber?.full_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Date & Time</p>
                <p className="font-medium">{formatDateTime(booking.starts_at)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="font-medium">{formatDuration(booking.service?.duration_minutes || 30)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Shop</p>
                <p className="font-medium">{booking.shop?.name}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold text-primary">
              {formatPrice(booking.price_cents)}
            </span>
          </div>

          {isCancellableStatus && (
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  disabled={tooLateToCancel}
                  title={tooLateToCancel ? "Too late to reschedule. Contact the shop directly." : undefined}
                  onClick={() => setRescheduleOpen(true)}
                >
                  Reschedule
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  disabled={tooLateToCancel}
                  title={tooLateToCancel ? "Too late to cancel. Contact the shop directly." : undefined}
                  onClick={() => setCancelOpen(true)}
                >
                  Cancel Booking
                </Button>
              </div>
              {tooLateToCancel && (
                <p className="text-center text-xs text-muted-foreground">
                  Too late to cancel or reschedule. Contact the shop directly.
                </p>
              )}
            </div>
          )}

          {booking.status === "completed" && !reviewLoading && (
            <>
              <Separator />
              {existingReview ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Your rating</span>
                  <StarRating rating={existingReview.rating} />
                </div>
              ) : (
                <Button variant="outline" className="w-full gap-2" onClick={() => setReviewOpen(true)}>
                  <Star className="h-4 w-4" />
                  Rate Your Visit
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <BookingStatusTimeline status={booking.status} />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel Booking"
        description="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Yes, Cancel"
        variant="destructive"
        onConfirm={handleCancel}
        loading={cancelling}
      />

      <RescheduleDialog
        open={rescheduleOpen}
        onOpenChange={setRescheduleOpen}
        booking={booking}
        onRescheduled={onUpdate}
      />

      <ReviewForm
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        bookingId={booking.id}
        onSubmitted={fetchReview}
      />
    </div>
  );
}
