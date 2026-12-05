"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Loader2, Calendar, User, Scissors, Clock, CheckCircle2, PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatPrice, formatDuration } from "@/lib/utils/format";
import { format, parseISO } from "date-fns";
import { useBookingStore } from "../stores/booking-store";
import { createBookingAction } from "../actions/create-booking";

function fireConfettiBurst() {
  const duration = 1200;
  const end = Date.now() + duration;
  const colors = ["#7c3aed", "#f59e0b", "#22c55e"];

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 60,
      origin: { x: 0.5, y: 0.7 },
      colors,
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 60,
      origin: { x: 0.5, y: 0.7 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();

  confetti({
    particleCount: 80,
    spread: 100,
    origin: { y: 0.6 },
    colors,
  });
}

function SuccessAnimation({ serviceName, dateTime, onDone }: { serviceName: string; dateTime: string; onDone: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-12 text-center"
    >
      {/* Checkmark circle */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 mb-6"
      >
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.3 }}
        >
          <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
        </motion.div>
      </motion.div>

      {/* Decorative elements */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="absolute"
      >
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 0, x: 0 }}
            animate={{
              opacity: [0, 1, 0],
              y: [0, -60 - Math.random() * 40],
              x: [(i - 3) * 30, (i - 3) * 50 + (Math.random() - 0.5) * 30],
            }}
            transition={{ duration: 1.2, delay: 0.3 + i * 0.08 }}
            className="absolute"
            style={{ left: "50%", top: "30%" }}
          >
            <PartyPopper className="h-4 w-4 text-primary" style={{ transform: `rotate(${i * 60}deg)` }} />
          </motion.div>
        ))}
      </motion.div>

      {/* Text */}
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-2xl font-bold text-green-600 dark:text-green-400"
      >
        Booking Confirmed!
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-2 text-muted-foreground"
      >
        {serviceName} — {dateTime}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0 }}
        className="mt-4 text-xs text-muted-foreground"
      >
        Redirecting to your bookings...
      </motion.p>
    </motion.div>
  );
}

export function BookingSummary() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { shopId, selectedService, selectedBarber, selectedSlot, notes, setNotes, reset } =
    useBookingStore();

  if (!selectedService || !selectedBarber || !selectedSlot || !shopId) {
    return <p className="text-muted-foreground">Please complete all steps first.</p>;
  }

  const dateTimeStr = format(parseISO(selectedSlot.slot_start), "MMM d 'at' h:mm a");

  async function handleConfirm() {
    setLoading(true);

    const result = await createBookingAction({
      shop_id: shopId!,
      barber_id: selectedBarber!.id,
      service_id: selectedService!.id,
      starts_at: selectedSlot!.slot_start,
      ends_at: selectedSlot!.slot_end,
      notes: notes.trim() || undefined,
    });

    if (result.success) {
      setSuccess(true);
      fireConfettiBurst();
      // Wait 2 seconds to show animation, then redirect
      setTimeout(() => {
        reset();
        router.push("/bookings");
      }, 2000);
    } else {
      toast.error(result.error);
      setLoading(false);
    }
  }

  return (
    <div>
      <AnimatePresence mode="wait">
        {success ? (
          <motion.div key="success">
            <Card>
              <CardContent className="p-6 relative overflow-hidden">
                <SuccessAnimation
                  serviceName={selectedService.name}
                  dateTime={dateTimeStr}
                  onDone={() => {}}
                />
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}>
            <h3 className="text-lg font-semibold mb-4">Review & Confirm</h3>
            <Card className="glass-card">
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

                <div className="space-y-1.5">
                  <Label htmlFor="booking-notes">Special requests (optional)</Label>
                  <Textarea
                    id="booking-notes"
                    placeholder='e.g. "Please leave the sides longer", "First time visit"'
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={500}
                  />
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
