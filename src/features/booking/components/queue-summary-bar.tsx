import { Users, Clock } from "lucide-react";
import { DEFAULT_SLOT_DURATION } from "@/lib/utils/constants";

interface SlotDisplay {
  status: string;
}

interface QueueSummaryBarProps {
  waitingCount: number;
  slots: SlotDisplay[];
}

export function QueueSummaryBar({ waitingCount, slots }: QueueSummaryBarProps) {
  const estimatedWait = waitingCount * DEFAULT_SLOT_DURATION;

  if (waitingCount === 0) return null;

  return (
    <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-3 mt-2">
      <div className="flex items-center gap-1.5 text-sm">
        <Users className="h-4 w-4 text-muted-foreground" />
        <span className="font-medium">{waitingCount} waiting</span>
      </div>
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>~{estimatedWait} min estimated wait</span>
      </div>
    </div>
  );
}
