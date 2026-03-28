"use client";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DAYS_OF_WEEK } from "@/lib/utils/constants";

interface ScheduleDayRowProps {
  dayOfWeek: number;
  isAvailable: boolean;
  startTime: string;
  endTime: string;
  onToggle: (available: boolean) => void;
  onStartChange: (time: string) => void;
  onEndChange: (time: string) => void;
}

export function ScheduleDayRow({
  dayOfWeek,
  isAvailable,
  startTime,
  endTime,
  onToggle,
  onStartChange,
  onEndChange,
}: ScheduleDayRowProps) {
  return (
    <div className="flex items-center gap-4 rounded-lg border p-4">
      <div className="w-28">
        <span className="font-medium text-sm">{DAYS_OF_WEEK[dayOfWeek]}</span>
      </div>

      <Switch checked={isAvailable} onCheckedChange={onToggle} />

      {isAvailable ? (
        <div className="flex items-center gap-2 flex-1">
          <Input
            type="time"
            value={startTime}
            onChange={(e) => onStartChange(e.target.value)}
            className="w-32"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Input
            type="time"
            value={endTime}
            onChange={(e) => onEndChange(e.target.value)}
            className="w-32"
          />
        </div>
      ) : (
        <span className="text-sm text-muted-foreground">Closed</span>
      )}
    </div>
  );
}
