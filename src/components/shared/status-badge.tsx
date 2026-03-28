import { Badge } from "@/components/ui/badge";
import { BOOKING_STATUSES, QUEUE_STATUSES } from "@/lib/utils/constants";
import type { BookingStatus, QueueEntryStatus } from "@/types/common";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: BookingStatus | QueueEntryStatus;
  type?: "booking" | "queue";
  className?: string;
}

export function StatusBadge({ status, type = "booking", className }: StatusBadgeProps) {
  const config = type === "booking"
    ? BOOKING_STATUSES[status as BookingStatus]
    : QUEUE_STATUSES[status as QueueEntryStatus];

  if (!config) return null;

  return (
    <Badge variant="outline" className={cn("border-0 font-medium", config.color, className)}>
      {config.label}
    </Badge>
  );
}
