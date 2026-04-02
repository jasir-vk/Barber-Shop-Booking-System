"use client";

import { Clock, Scissors, SparklesIcon, Droplets, Paintbrush, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice, formatDuration } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import { useBookingStore } from "../stores/booking-store";
import type { Service } from "@/types/database";

// Auto-detect service icon from name keywords
const SERVICE_ICON_MAP: { keywords: string[]; icon: LucideIcon; color: string }[] = [
  { keywords: ["haircut", "cut", "trim", "fade", "taper", "buzz"], icon: Scissors, color: "text-blue-500 bg-blue-500/10" },
  { keywords: ["beard", "shave", "razor", "goatee"], icon: Paintbrush, color: "text-amber-500 bg-amber-500/10" },
  { keywords: ["wash", "shampoo", "rinse", "clean"], icon: Droplets, color: "text-cyan-500 bg-cyan-500/10" },
  { keywords: ["full", "combo", "complete", "premium", "deluxe", "vip"], icon: SparklesIcon, color: "text-purple-500 bg-purple-500/10" },
];

function getServiceIcon(name: string): { Icon: LucideIcon; color: string } {
  const lower = name.toLowerCase();
  for (const entry of SERVICE_ICON_MAP) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return { Icon: entry.icon, color: entry.color };
    }
  }
  return { Icon: Scissors, color: "text-primary bg-primary/10" };
}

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
        {activeServices.map((service) => {
          const { Icon, color } = getServiceIcon(service.name);

          return (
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
                <div className="flex items-start gap-3">
                  <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{service.name}</span>
                      <span className="text-lg font-bold text-primary">
                        {formatPrice(service.price_cents)}
                      </span>
                    </div>
                    {service.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {service.description}
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDuration(service.duration_minutes)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
