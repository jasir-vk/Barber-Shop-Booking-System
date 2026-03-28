import { Scissors, ArrowRight, Clock, Calendar, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SLOT_LABELS } from "@/lib/utils/constants";
import { formatTime } from "@/lib/utils/format";

interface SlotDisplay {
  time: string;
  customerName: string | null;
  serviceName: string | null;
  status: "cutting" | "next_up" | "waiting" | "booked" | "available";
  bookingId: string | null;
}

const statusIcons = {
  cutting: Scissors,
  next_up: ArrowRight,
  waiting: Clock,
  booked: Calendar,
  available: Check,
};

interface SlotStatusRowProps {
  slot: SlotDisplay;
}

export function SlotStatusRow({ slot }: SlotStatusRowProps) {
  const config = SLOT_LABELS[slot.status];
  const Icon = statusIcons[slot.status];

  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <span className="text-sm font-mono text-muted-foreground w-16 shrink-0">
        {formatTime(slot.time)}
      </span>

      <div className="flex-1 min-w-0">
        {slot.customerName ? (
          <div>
            <span className="text-sm font-medium">{slot.customerName}</span>
            {slot.serviceName && (
              <span className="text-xs text-muted-foreground ml-2">
                {slot.serviceName}
              </span>
            )}
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">Open slot</span>
        )}
      </div>

      <Badge variant="outline" className={`shrink-0 border-0 gap-1 ${config.color}`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    </div>
  );
}
