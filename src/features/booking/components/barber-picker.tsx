"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useBookingStore } from "../stores/booking-store";
import type { Profile } from "@/types/database";

interface BarberPickerProps {
  barbers: Profile[];
}

export function BarberPicker({ barbers }: BarberPickerProps) {
  const { selectedBarber, setBarber } = useBookingStore();

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Choose a Barber</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {barbers.map((barber) => {
          const initials = barber.full_name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);

          return (
            <Card
              key={barber.id}
              className={cn(
                "cursor-pointer transition-all hover:shadow-md",
                selectedBarber?.id === barber.id &&
                  "ring-2 ring-primary shadow-md"
              )}
              onClick={() => setBarber(barber)}
            >
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={barber.avatar_url || undefined} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div>
                  <span className="font-medium">{barber.full_name}</span>
                  <p className="text-xs text-muted-foreground">Available</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
