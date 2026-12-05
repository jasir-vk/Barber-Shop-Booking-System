"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, X } from "lucide-react";
import { StepIndicator } from "@/components/ui/step-indicator";

const BOOKING_STEPS = ["Service", "Barber", "Date & Time", "Confirm"];
import { ServicePicker } from "./service-picker";
import { BarberPicker } from "./barber-picker";
import { TimeSlotPicker } from "./time-slot-picker";
import { BookingSummary } from "./booking-summary";
import { useBookingStore } from "../stores/booking-store";
import type { Service, Profile } from "@/types/database";

interface BookingWizardProps {
  shopId: string;
  services: Service[];
  barbers: Profile[];
  onCancel: () => void;
}

export function BookingWizard({ shopId, services, barbers, onCancel }: BookingWizardProps) {
  const { step, setShopId, prevStep, reset } = useBookingStore();

  useEffect(() => {
    setShopId(shopId);
    return () => reset();
  }, [shopId, setShopId, reset]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {step > 1 && (
          <Button variant="ghost" size="icon" onClick={prevStep}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
        )}
        <div className="flex-1">
          <StepIndicator steps={BOOKING_STEPS} currentStep={step} />
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => { reset(); onCancel(); }}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {step === 1 && <ServicePicker services={services} />}
          {step === 2 && <BarberPicker barbers={barbers} />}
          {step === 3 && <TimeSlotPicker />}
          {step === 4 && <BookingSummary />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
