"use client";

import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice, formatDuration } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import { useBookingStore } from "../stores/booking-store";
import type { Service } from "@/types/database";

interface ServicePickerProps {
  services: Service[];
}

export function ServicePicker({ services }: ServicePickerProps) {
  const { selectedService, setService } = useBookingStore();
  const activeServices = services.filter((s) => s.is_active);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Choose a Service</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {activeServices.map((service) => (
          <Card
            key={service.id}
            className={cn(
              "cursor-pointer transition-all hover:shadow-md",
              selectedService?.id === service.id &&
                "ring-2 ring-primary shadow-md"
            )}
            onClick={() => setService(service)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">{service.name}</span>
                <span className="text-lg font-bold text-primary">
                  {formatPrice(service.price_cents)}
                </span>
              </div>
              {service.description && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {service.description}
                </p>
              )}
              <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatDuration(service.duration_minutes)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
