import { create } from "zustand";
import type { Service, Profile } from "@/types/database";

interface TimeSlot {
  slot_start: string;
  slot_end: string;
}

interface BookingStore {
  step: number;
  shopId: string | null;
  selectedService: Service | null;
  selectedBarber: Profile | null;
  selectedDate: Date | null;
  selectedSlot: TimeSlot | null;
  notes: string;
  setStep: (step: number) => void;
  setShopId: (id: string) => void;
  setService: (service: Service) => void;
  setBarber: (barber: Profile) => void;
  setDate: (date: Date) => void;
  setSlot: (slot: TimeSlot) => void;
  setNotes: (notes: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
}

export const useBookingStore = create<BookingStore>((set) => ({
  step: 1,
  shopId: null,
  selectedService: null,
  selectedBarber: null,
  selectedDate: null,
  selectedSlot: null,
  notes: "",
  setStep: (step) => set({ step }),
  setShopId: (shopId) => set({ shopId }),
  setService: (service) => set({ selectedService: service, step: 2 }),
  setBarber: (barber) => set({ selectedBarber: barber, step: 3 }),
  setDate: (date) => set({ selectedDate: date }),
  setSlot: (slot) => set({ selectedSlot: slot, step: 4 }),
  setNotes: (notes) => set({ notes }),
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 4) })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) })),
  reset: () =>
    set({
      step: 1,
      shopId: null,
      selectedService: null,
      selectedBarber: null,
      selectedDate: null,
      selectedSlot: null,
      notes: "",
    }),
}));
